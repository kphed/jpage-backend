import get from 'axios';
import { RedisClientType } from 'redis';
import { createPublicClient, http, getContract } from 'viem';
import { mainnet } from 'viem/chains';

const client = createPublicClient({
  chain: mainnet,
  transport: http('http://localhost:8545'),
});

const factory = getContract({
  address: '0xFBA3912Ca04dd458c843e2EE08967fC04f3579c2',
  abi: [
    {
      inputs: [
        {
          internalType: 'contract ERC721',
          name: 'collection',
          type: 'address',
        },
      ],
      name: 'moonBooks',
      outputs: [
        {
          internalType: 'contract MoonBook',
          name: 'book',
          type: 'address',
        },
      ],
      stateMutability: 'view',
      type: 'function',
    },
  ],
  publicClient: client,
});

export default (app: any, store: RedisClientType) => {};
