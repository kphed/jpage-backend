const { createClient } = require("redis");
const axios = require("axios");

const API_URL = "https://prod-api.kosetto.com/users/by-id";

const client = createClient({
    url: "redis://localhost:6379",
});

const wait = (ms) =>
    new Promise((resolve) => {
        setTimeout(resolve, ms);
    });

const startWork = async () => {
    await client.connect();

    return syncUser(0, 0);
};

const syncUser = async (id, tries = 0) => {
    if (!id) {
        id = parseInt((await client.get("lastSyncedId")) || "10", 10) + 1;
    }

    console.log("id: ", id);
    console.log("tries: ", tries);
    console.log("\n");

    try {
        const { data } = await axios.get(`${API_URL}/${id}`);
        const username = data.twitterUsername.toLowerCase();

        await client.hSet("users", username, JSON.stringify(data));
        await client.set("lastSyncedId", id);

        // Sleep for 1 second.
        await wait(250);

        return syncUser(id + 1);
    } catch (err) {
        // Move on to the next user if
        if (tries > 5) {
            try {
                await axios.get(`${API_URL}/${id + 1}`);

                // Move on to the next user if the next user exists.
                return syncUser(id + 1);
            } catch (err) {
                // Retry again if we're at the very last user ID.
                return syncUser(id, 0);
            }
        }

        // Sleep for 10 seconds.
        await wait(10_000);

        return syncUser(id, tries + 1);
    }
};

startWork();
