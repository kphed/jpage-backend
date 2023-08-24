import { createClient, RedisClientType } from "redis";

const client = createClient({
    url: "redis://localhost:6379",
});

export default (app: any) => {
    app.get("/friends", (req: any, res: any, next: any) => {
        res.send(200);

        next();
    });
};
