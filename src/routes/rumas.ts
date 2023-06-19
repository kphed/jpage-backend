import errs from "restify-errors";
import { createPublicClient, PublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import rumasMetadata from "../data/rumasMetadata";

const client: PublicClient = createPublicClient({
    chain: mainnet,
    transport: http(
        "https://eth-mainnet.g.alchemy.com/v2/XnkzWqO3JbuJmw5n0rvsc0dftWOerxOk"
    ),
});

export default (app: any) => {
    app.get("/rumas/:id", async (req: any, res: any) => {
        const id = parseInt(req.params.id, 10);

        if (Number.isNaN(id))
            return res.send(new errs.BadRequestError("Invalid ID"));

        try {
            const data = await client.readContract({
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

            if (Number(data) <= id)
                return res.send(new errs.BadRequestError("Invalid ID"));

            res.send(rumasMetadata[id] ? rumasMetadata[id].attributes : {});
        } catch (err: any) {
            res.send(new errs.BadRequestError(err.message));
        }
    });

    app.get("/rumas/many/:ids", async (req: any, res: any) => {
        const ids = req.params.ids
            .split(",")
            .map((id: string) => parseInt(id, 10));

        try {
            const data = await client.readContract({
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
            const attributes = [];

            // Validate params
            for (let i = 0; i < ids.length; i += 1) {
                const id = ids[i];

                if (Number.isNaN(id) || Number(data) <= id)
                    return res.send(new errs.BadRequestError("Invalid ID"));

                attributes.push(rumasMetadata[id].attributes);
            }

            res.send(attributes);
        } catch (err: any) {
            res.send(new errs.BadRequestError(err.message));
        }
    });
};
