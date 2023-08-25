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

    return syncUser();
};

const syncUser = async (id) => {
    if (!id) {
        id = parseInt((await client.get("lastSyncedId")) || "11", 10) + 1;
    }

    try {
        const { data } = await axios.get(`${API_URL}/${id}`);

        await client.hSet("users", data.twitterUsername, JSON.stringify(data));
        await client.set("lastSyncedId", id);

        // Sleep for 1 second.
        await wait(250);

        return syncUser(id + 1);
    } catch (err) {
        await client.set("lastSyncedId", id);

        // Sleep for 1 minute.
        await wait(60_000);

        return syncUser(id);
    }
};

startWork();
