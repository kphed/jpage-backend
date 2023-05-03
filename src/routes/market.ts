import get from 'axios';
import { RedisClientType } from 'redis';
import crypto from 'crypto';

const openseaBaseEndpoint = 'https://api.opensea.io/v2';

const openseaQueryEndpoints = [
  // Search for NFTs matching a specified search string.
  {
    route: '/listings/:chainId/:tokenAddress/:tokenId',
    query: 'orders/{chain}/seaport/listings',
    getEndpoint: ({ chainId, tokenAddress, tokenId }: any) => {
      const chains: any = {
        1: 'ethereum',
      };

      return `${openseaBaseEndpoint}/orders/${chains[chainId]}/seaport/listings?asset_contract_address=${tokenAddress}&token_ids=${tokenId}`;
    },
  },
];

const openseaQueryHeaders = {
  headers: { 'X-API-KEY': process.env.OPENSEA_API_KEY },
};

export default (app: any, store: RedisClientType) => {
  console.log('\nMARKET ROUTES');

  openseaQueryEndpoints.forEach(({ query, route, getEndpoint }) => {
    console.log(`Creating route: ${route}`);

    app.get(route, async (req: any, res: any) => {
      const openseaEndpoint = getEndpoint(req.params);
      const openseaEndpointCacheHash = crypto
        .createHash('md5')
        .update(openseaEndpoint)
        .digest('hex');

      // Otherwise, call Infura API and cache the response for future requests
      try {
        const { data } = await get(openseaEndpoint, openseaQueryHeaders);

        await store.HSET(query, openseaEndpointCacheHash, JSON.stringify(data));

        res.send(data);
      } catch (err) {
        console.error(`${openseaEndpoint}: ${err}`);

        res.send(err);
      }
    });
  });
};
