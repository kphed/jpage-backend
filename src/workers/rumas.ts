import * as dotenv from 'dotenv';

dotenv.config();

import { createPublicClient, http } from 'viem';
import { mainnet } from 'viem/chains';

const {
  RPC_URL,
  RUMA_COLLECTION,
  RUMA_PAGE,
  RUMA_COLLECTION_CREATION_BLOCK,
}: any = process.env;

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
              internalType: 'address',
              name: 'from',
              type: 'address',
            },
            {
              indexed: true,
              internalType: 'address',
              name: 'to',
              type: 'address',
            },
            {
              indexed: true,
              internalType: 'uint256',
              name: 'id',
              type: 'uint256',
            },
          ],
          name: 'Transfer',
          type: 'event',
        },
      ],
      eventName: 'Transfer',
      address: RUMA_COLLECTION,
      fromBlock: BigInt(RUMA_COLLECTION_CREATION_BLOCK || 0),
      args: {
        from: RUMA_COLLECTION,
        to: RUMA_PAGE,
      },
    }),
  });
