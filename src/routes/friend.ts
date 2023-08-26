import errs from "restify-errors";
import axios from "axios";
import { main } from "../data/friendtech";

const API_URL = "https://prod-api.kosetto.com/users/by-id";

export default (app: any, client: any) => {
    app.get("/friend/:username", async (req: any, res: any) => {
        const username = req.params.username.toLowerCase();

        try {
            let data = await client.hGet("users", username);

            try {
                const { id } = JSON.parse(data);
                const { data: newData } = await axios.get(`${API_URL}/${id}`);
                const newDataJSON = JSON.stringify(newData);

                if ((newData.twitterUsername, newData.address)) {
                    if (newDataJSON !== data) {
                        await client.hSet("users", username, newDataJSON);

                        data = newDataJSON;
                    }
                }
            } catch (err) {
                console.log(err);
            }

            return res.json(data);
        } catch (err) {
            return res.send(new errs.BadRequestError("Invalid Username"));
        }
    });

    app.get("/friend/by-user/:username", async (req: any, res: any) => {
        try {
            const token = await main();
            const username = req.params.username.toLowerCase();
            const { data } = await axios.get(
                `https://prod-api.kosetto.com/search/users?username=`,
                {
                    headers: {
                        Authorization: token,
                        "Content-Type": "application/json",
                        Accept: "application/json",
                        Referer: "https://www.friend.tech/",
                    },
                }
            );

            return res.json(data);

            for (let i = 0; i < data.length; i += 1) {
                if (data[i].username.toLowerCase() === username)
                    return res.json(JSON.stringify(data[i]));
            }

            return res.send(new errs.BadRequestError("Invalid Username"));
        } catch (err) {
            console.log(err);

            return res.send(new errs.BadRequestError("Invalid Username"));
        }
    });
};
