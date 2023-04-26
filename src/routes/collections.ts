import { Application } from 'express';
import get from 'axios';
import store from '../store';

export default (app: Application) => {
  app.get('/collections/:chainId/:tokenAddress/:tokenId', async (req, res) => {
    const { chainId, tokenAddress, tokenId } = req.params;
    const { client } = await store();

    try {
      // Attempt to serve cached data
      const data = await client.HGET(tokenAddress, tokenId);

      if (data) {
        return res.json(data);
      }

      // Fetch data from Infura if not cached
      const { data: infuraData } = await get(
        `https://nft.api.infura.io/networks/${chainId}/nfts/${tokenAddress}/tokens/${tokenId}`,
        {
          auth: {
            username: process.env.INFURA_API_KEY || '',
            password: process.env.INFURA_API_KEY_SECRET || '',
          },
        }
      );
      const stringifiedData = JSON.stringify(infuraData);

      // Cache Infura data for future requests
      await client.HSET(tokenAddress, tokenId, stringifiedData);

      res.json(stringifiedData);
    } catch (err) {
      console.error(err);
    }
  });
};
