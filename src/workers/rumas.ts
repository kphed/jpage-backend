import * as dotenv from "dotenv";

dotenv.config();

import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import Promise from "bluebird";
import createRedisClient from "../store";

// @ts-ignore
BigInt.prototype.toJSON = function () {
    // Enables us to serialize BigInt types to JSON string format
    return this.toString();
};

const { RPC_URL }: any = process.env;
const RUMA_COLLECTION: any = process.env.RUMA_COLLECTION?.toLowerCase();
const RUMA_PAGE: any = process.env.RUMA_PAGE?.toLowerCase();
const RUMA_COLLECTION_CREATION_BLOCK: any =
    process.env.RUMA_COLLECTION_CREATION_BLOCK || 0n;

const client = createPublicClient({
    chain: mainnet,
    transport: http(RPC_URL),
});

const getDeposits = async () =>
    client.getFilterLogs({
        filter: await client.createContractEventFilter({
            abi: [
                {
                    anonymous: false,
                    inputs: [
                        {
                            indexed: true,
                            internalType: "address",
                            name: "from",
                            type: "address",
                        },
                        {
                            indexed: true,
                            internalType: "address",
                            name: "to",
                            type: "address",
                        },
                        {
                            indexed: true,
                            internalType: "uint256",
                            name: "id",
                            type: "uint256",
                        },
                    ],
                    name: "Transfer",
                    type: "event",
                },
            ],
            eventName: "Transfer",
            address: RUMA_COLLECTION,
            fromBlock: BigInt(RUMA_COLLECTION_CREATION_BLOCK || 0),
            args: {
                from: RUMA_COLLECTION,
                to: RUMA_PAGE,
            },
        }),
    });

interface OwnershipSchema {
    name: string;
    symbol: string;
    collectionAddress: string;
    pageAddress: string;
    lastBlockNumber: bigint;
    lastId: bigint;
    owners: {
        [key: string]: {
            id: bigint;
            status: "deposited" | "listed" | "withdrawn";
        }[];
    };
}

const collectionName = () =>
    client.readContract({
        address: RUMA_COLLECTION,
        abi: [
            {
                inputs: [],
                name: "name",
                outputs: [
                    {
                        internalType: "string",
                        name: "",
                        type: "string",
                    },
                ],
                stateMutability: "view",
                type: "function",
            },
        ],
        functionName: "name",
    });

const collectionSymbol = () =>
    client.readContract({
        address: RUMA_COLLECTION,
        abi: [
            {
                inputs: [],
                name: "symbol",
                outputs: [
                    {
                        internalType: "string",
                        name: "",
                        type: "string",
                    },
                ],
                stateMutability: "view",
                type: "function",
            },
        ],
        functionName: "symbol",
    });

const collectionOwnerOf = (id: bigint) =>
    client.readContract({
        address: RUMA_COLLECTION,
        abi: [
            {
                inputs: [
                    {
                        internalType: "uint256",
                        name: "id",
                        type: "uint256",
                    },
                ],
                name: "ownerOf",
                outputs: [
                    {
                        internalType: "address",
                        name: "owner",
                        type: "address",
                    },
                ],
                stateMutability: "view",
                type: "function",
            },
        ],
        functionName: "ownerOf",
        args: [id],
    });

const pageOwnerOf = (id: bigint) =>
    client.readContract({
        address: RUMA_PAGE,
        abi: [
            {
                inputs: [
                    {
                        internalType: "uint256",
                        name: "id",
                        type: "uint256",
                    },
                ],
                name: "ownerOf",
                outputs: [
                    {
                        internalType: "address",
                        name: "owner",
                        type: "address",
                    },
                ],
                stateMutability: "view",
                type: "function",
            },
        ],
        functionName: "ownerOf",
        args: [id],
    });

const pageListingSeller = (id: bigint) =>
    client.readContract({
        address: RUMA_PAGE,
        abi: [
            {
                inputs: [
                    {
                        internalType: "uint256",
                        name: "",
                        type: "uint256",
                    },
                ],
                name: "listings",
                outputs: [
                    {
                        internalType: "address",
                        name: "seller",
                        type: "address",
                    },
                    {
                        internalType: "uint48",
                        name: "price",
                        type: "uint48",
                    },
                    {
                        internalType: "uint48",
                        name: "tip",
                        type: "uint48",
                    },
                ],
                stateMutability: "view",
                type: "function",
            },
        ],
        functionName: "listings",
        args: [id],
    });

const initializeOwnership = async () => {
    const deposits: any = await getDeposits();
    const name: any = await collectionName();
    const symbol: any = await collectionSymbol();
    const ownership: OwnershipSchema = {
        name,
        symbol,
        collectionAddress: RUMA_COLLECTION,
        pageAddress: RUMA_PAGE,
        lastBlockNumber: 0n,
        lastId: 0n,
        owners: {},
    };
    const redisClient = await createRedisClient();

    await Promise.each(deposits, async ({ blockNumber, args: { id } }: any) => {
        ownership.lastBlockNumber = blockNumber;
        ownership.lastId = id;

        // Default owner and status
        let owner: any = await collectionOwnerOf(id);
        let status: any = "withdrawn";

        // If owner is undefined or null, skip
        if (!owner) return;

        // Convert to lowercase to ensure consistent hex string comparison
        owner = owner.toLowerCase();

        // Update owner and status if token is deposited in Page contract
        if (owner === RUMA_PAGE) {
            owner = (await pageOwnerOf(id)).toLowerCase();

            // If the token is listed, then we need to get the listing seller
            if (owner === RUMA_PAGE) {
                const [seller]: any = await pageListingSeller(id);

                owner = seller;
                status = "listed";
            } else {
                status = "deposited";
            }
        }

        // Add the token owner and status data to ownership
        if (ownership.owners[owner]) {
            ownership.owners[owner].push({ id, status });
        } else {
            ownership.owners[owner] = [{ id, status }];
        }
    });

    redisClient.hSet("collections", RUMA_COLLECTION, JSON.stringify(ownership));
};

initializeOwnership();
