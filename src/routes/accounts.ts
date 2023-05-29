import { RedisClientType } from "redis";

const COLLECTIONS = ["0xc0bf43a4ca27e0976195e6661b099742f10507e5"];

export default (app: any, client: RedisClientType) => {
    console.log("\nACCOUNT ROUTES");

    app.get("/account/:address", async (req: any, res: any) => {
        try {
            const address = req.params.address
                ? req.params.address.toLowerCase()
                : "";
            const collections = await client.hGetAll("collections");

            if (!collections || !collections[COLLECTIONS[0]]) return res.send({});

            // TODO: Iterate over collections and compile all owned NFTs
            const page = JSON.parse(collections[COLLECTIONS[0]]);

            res.send(page.owners && page.owners[address] || {});
        } catch (err: any) {
            res.send(err.message);
        }
    });
};
