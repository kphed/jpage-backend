import get from 'axios';
import { RedisClientType } from 'redis';
import crypto from 'crypto';

const infuraBaseEndpoint = 'https://nft.api.infura.io';

const infuraQueryEndpoints = [
  // Search for NFTs matching a specified search string.
  {
    cache: false,
    route: '/search/:chainId/:query/:cursor?',
    query: 'networks/{chainId}/nfts/search',
    getEndpoint: ({ chainId, query, cursor }: any) => {
      const optionalCursor = cursor ? `&cursor=${cursor}` : '';

      return `${infuraBaseEndpoint}/networks/${chainId}/nfts/search?query=${query}${optionalCursor}`;
    },
  },
  // Get NFT data for the given NFT token ID and contract address.
  {
    cache: true,
    route: '/token/:chainId/:tokenAddress/:tokenId',
    query: 'networks/{chainId}/nfts/{tokenAddress}/tokens/{tokenId}',
    getEndpoint: ({ chainId, tokenAddress, tokenId }: any) => {
      return `${infuraBaseEndpoint}/networks/${chainId}/nfts/${tokenAddress}/tokens/${tokenId}`;
    },
  },
  // Get the contract level metadata for a given contract address.
  {
    cache: true,
    route: '/contract/:chainId/:tokenAddress',
    query: 'networks/{chainId}/nfts/{tokenAddress}',
    getEndpoint: ({ chainId, tokenAddress }: any) => {
      return `${infuraBaseEndpoint}/networks/${chainId}/nfts/${tokenAddress}`;
    },
  },
  // Get all NFTs for a given contract address (including metadata).
  {
    cache: false,
    route: '/tokens/:chainId/:tokenAddress/:cursor?',
    query: 'networks/{chainId}/nfts/{tokenAddress}/tokens',
    getEndpoint: ({ chainId, tokenAddress, cursor }: any) => {
      const optionalCursor = cursor ? `?cursor=${cursor}` : '';

      return `${infuraBaseEndpoint}/networks/${chainId}/nfts/${tokenAddress}/tokens${optionalCursor}`;
    },
  },
  // Get NFT owners for a specific token address and a token ID.
  {
    cache: true,
    route: '/token/owner/:chainId/:tokenAddress/:tokenId',
    query: 'networks/{chainId}/nfts/{tokenAddress}/{tokenId}/owners',
    getEndpoint: ({ chainId, tokenAddress, tokenId }: any) => {
      return `${infuraBaseEndpoint}/networks/${chainId}/nfts/${tokenAddress}/${tokenId}/owners`;
    },
  },
  // Gets all NFTs owned by a given wallet address.
  {
    cache: false,
    route: '/tokens/owner/:chainId/:walletAddress/:cursor?',
    query: 'networks/{chainId}/accounts/{walletAddress}/assets/nfts',
    getEndpoint: ({ chainId, walletAddress, cursor }: any) => {
      const optionalCursor = cursor ? `?cursor=${cursor}` : '';

      return `${infuraBaseEndpoint}/networks/${chainId}/accounts/${walletAddress}/assets/nfts${optionalCursor}`;
    },
  }
];

const infuraQueryHeaders = {
  auth: {
    username: process.env.INFURA_API_KEY || '',
    password: process.env.INFURA_API_KEY_SECRET || '',
  },
};

export default (app: any, store: RedisClientType) => {
  console.log('\nCOLLECTION ROUTES');

  const checkCache = async (key: string, field: string) => {
    try {
      // Attempt to fetch cached data with the key and field combination
      const data = await store.HGET(key, field);

      return data ? JSON.parse(data) : null;
    } catch (err) {
      console.error('checkCache', err);
    }
  };

  infuraQueryEndpoints.forEach(({ query, route, cache, getEndpoint }) => {
    console.log(`Creating route: ${route}`);

    app.get(route, async (req: any, res: any) => {
      const infuraEndpoint = getEndpoint(req.params);
      const infuraEndpointCacheHash = crypto
        .createHash('md5')
        .update(infuraEndpoint)
        .digest('hex');

      // Otherwise, call Infura API and cache the response for future requests
      try {
        if (cache) {
          const cachedData = await checkCache(query, infuraEndpointCacheHash);

          if (cachedData) {
            res.send(cachedData);

            return;
          }
        }

        const { data } = await get(infuraEndpoint, infuraQueryHeaders);

        await store.HSET(query, infuraEndpointCacheHash, JSON.stringify(data));

        res.send(data);
      } catch (err) {
        console.error(`${infuraEndpoint}: ${err}`);

        res.send(err);
      }
    });
  });
};
