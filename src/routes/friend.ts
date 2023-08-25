import errs from "restify-errors";
import axios from "axios";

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
};
