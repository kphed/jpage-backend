import fs from "fs";
import errs from "restify-errors";
import { createPublicClient, PublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import images from "images";
import rumasMetadata from "../data/rumasMetadata";

const client: PublicClient = createPublicClient({
    chain: mainnet,
    transport: http(
        "https://eth-mainnet.g.alchemy.com/v2/XnkzWqO3JbuJmw5n0rvsc0dftWOerxOk"
    ),
});

let nextId: any;

const formatImageName = (imageDirName: string, imageName: string) =>
    `${__dirname}/../assets/${imageDirName}/${imageName.replaceAll(
        " ",
        "_"
    )}.png`;

const updateNextId = async () => {
    nextId = await client.readContract({
        address: "0xBaB2a8210F788E30972F085831498A01CF0C36E7",
        abi: [
            {
                inputs: [],
                name: "nextId",
                outputs: [
                    {
                        internalType: "uint256",
                        name: "",
                        type: "uint256",
                    },
                ],
                stateMutability: "view",
                type: "function",
            },
        ],
        functionName: "nextId",
    });
};

client.watchContractEvent({
    address: "0xBaB2a8210F788E30972F085831498A01CF0C36E7",
    abi: [
        {
            anonymous: false,
            inputs: [],
            name: "Mint",
            type: "event",
        },
    ],
    onLogs: () => {
        updateNextId();
    },
});

client.watchContractEvent({
    address: "0xBaB2a8210F788E30972F085831498A01CF0C36E7",
    abi: [
        {
            anonymous: false,
            inputs: [],
            name: "BatchMint",
            type: "event",
        },
    ],
    onLogs: () => {
        updateNextId();
    },
});

updateNextId();

const validId = (id: number) => {
    if (Number.isNaN(id)) return false;

    if (Number(nextId) - 1 <= id) return false;

    return true;
};

export default (app: any) => {
    app.get("/rumas/image/:id", async (req: any, res: any) => {
        const id = parseInt(req.params.id, 10);

        if (!validId(id))
            return res.send(new errs.BadRequestError("Invalid ID"));

        const imagePath = `${__dirname}/../assets/${id}.png`;
        const {
            attributes: { color, background, face, shell, hat },
        } = rumasMetadata[id];
        const imageBackground = formatImageName("backgrounds", background);
        const imageFace = formatImageName("faces", face);
        const imageShell = formatImageName(
            "shells",
            color === "None" ? shell : `${shell} ${color}`
        );
        const imageHat = formatImageName("hats", hat);

        try {
            const img = await fs.readFileSync(imagePath);

            res.sendRaw(img);
        } catch (err: any) {
            if (err && err.code === "ENOENT") {
                await images(imageBackground)
                    .size(500)
                    .draw(images(imageFace), 0, 0)
                    .draw(images(imageShell), 0, 0)
                    .draw(images(imageHat), 0, 0)
                    .save(imagePath, { quality: 100 });

                const img = await fs.readFileSync(imagePath);

                res.sendRaw(img);
            } else {
                console.error(err);
            }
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
