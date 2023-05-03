import { RedisClientType } from 'redis';
import { createPublicClient, http } from 'viem';
import { mainnet } from 'viem/chains';

const client = createPublicClient({
  chain: mainnet,
  transport: http('http://35.168.170.181:8545'),
});

const factoryQueryEndpoints = [
  // Search for NFTs matching a specified search string.
  {
    route: '/contracts/factory/:chainId/:tokenAddress',
    execute: async ({ chainId, tokenAddress }: any) => {
      const data = await client.readContract({
        address: '0x0c03eCB91Cb50835e560a7D52190EB1a5ffba797',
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
        functionName: 'moonBooks',
        args: [tokenAddress],
      });

      return data;
    },
  },
];

export default (app: any, _: RedisClientType) => {
  console.log('\nCONTRACT ROUTES');

  factoryQueryEndpoints.forEach(({ route, execute }) => {
    console.log(`Creating factory contract route: ${route}`);

    app.get(route, async (req: any, res: any) => {
      try {
        const results = await execute(req.params);

        res.send({
          address: results,
        });
      } catch (err) {
        res.send({});

        console.error(err);
      }
    });
  });
};
