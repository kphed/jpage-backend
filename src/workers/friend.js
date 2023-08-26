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

    return syncUser(0);
};

const syncUser = async (id) => {
    if (!id) {
        id = parseInt((await client.get("lastSyncedId")) || "10", 10) + 1;
    }

    if (id > 200_000) return syncUser(11);

    try {
        const { data } = await axios.get(`${API_URL}/${id}`);
        const username = data.twitterUsername.toLowerCase();
        const dataJSON = JSON.stringify(data);
        const storedData = await client.hGet("users", username);

        if (!storedData || dataJSON !== storedData) {
            await client.hSet("users", username, JSON.stringify(data));
            await client.set("lastSyncedId", id);

            console.log("Synced: ", id);
        } else {
            console.log("Duplicate: ", id);
        }

        // Sleep for 1 second.
        await wait(1000);

        return syncUser(id + 1);
    } catch (err) {
        console.log("Error: ", id);

        await wait(1000);

        return syncUser(id + 1);
    }
};

startWork();
