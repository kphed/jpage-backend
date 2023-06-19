import rumas from "./rumas";

export default (app: any) => {
    rumas(app);

    app.get("/status", (req: any, res: any, next: any) => {
        res.send(200);

        next();
    });
};
