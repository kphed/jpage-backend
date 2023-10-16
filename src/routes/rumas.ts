import fs from "fs";
import errs from "restify-errors";
import rumasMetadata from "../data/rumasMetadata";
import ipfsRumasMetadata from "../data/ipfsRumasMetadata";

const TOKEN_ID_CUTOFF = 546;

const validId: (id: number) => boolean = (id: number) => {
    if (Number.isNaN(id)) return false;

    if (TOKEN_ID_CUTOFF <= id) return false;

    return true;
};

export default (app: any) => {
    app.get('/rumas/metadata/:id', (req: any, res: any, next: any) => {
        const id = parseInt(req.params.id, 10);
        const metadataIndex = id - 1;

        if (!validId(id)) return res.send(new errs.BadRequestError("Invalid ID"));

        res.json({ ...ipfsRumasMetadata[metadataIndex], source: 'https://turquoise-mean-galliform-886.mypinata.cloud/ipfs/QmZcxuBeDHJektLRXVASi4gWe2oB7Q6ZcySNgqu6S1Bwq3' });

        next();
    });

    app.get("/rumas/image/:id", async (req: any, res: any) => {
        const id = parseInt(req.params.id, 10);

        if (!validId(id)) return res.send(new errs.BadRequestError("Invalid ID"));

        const imagePath = `./assets/${id}.png`;

        try {
            const img = await fs.readFileSync(imagePath);

            res.sendRaw(img);
        } catch (err: any) {
            console.error(err);
        }
    });

    app.get("/rumas/:id", (req: any, res: any, next: any) => {
        const id = parseInt(req.params.id, 10);

        if (!validId(id))
            return res.send(new errs.BadRequestError("Invalid ID"));

        res.send(rumasMetadata[id] ? rumasMetadata[id].attributes : {});

        next();
    });

    app.get("/rumas/many/:ids", async (req: any, res: any) => {
        const ids = req.params.ids
            .split(",")
            .map((id: string) => parseInt(id, 10));
        const attributes = [];

        // Validate params
        for (let i = 0; i < ids.length; i += 1) {
            const id = ids[i];

            if (!validId(id))
                return res.send(new errs.BadRequestError("Invalid ID"));

            attributes.push(rumasMetadata[id].attributes);
        }

        res.send(attributes);
    });
};
