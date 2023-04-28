import { Application } from 'express';
import get from 'axios';
import { Promise } from 'bluebird';
import store from '../store';

export default (app: Application) => {
  app.get(
    '/collections/:chainId/:tokenAddress/:fromTokenId-:toTokenId',
    async (req, res) => {
      const { chainId, tokenAddress, fromTokenId, toTokenId } = req.params;
      const containerSize = parseInt(toTokenId) - parseInt(fromTokenId) + 1;

      if (!containerSize) {
        // Response with an empty object if invalid token ID range
        return res.json({});
      }

      try {
        const { client } = await store();
        const dataContainer = [...Array(containerSize).keys()];

        const data = await Promise.map(dataContainer, async (_, index) => {
          const tokenId = (parseInt(fromTokenId) + index).toString();

          // Attempt to serve cached data
          const data = await client.HGET(tokenAddress, tokenId);

          if (data) return data;

          let infuraData = {};

          // Inner try/catch to handle failed Infura requests
          try {
            // Fetch data from Infura if not cached
            const { data } = await get(
              `https://nft.api.infura.io/networks/${chainId}/nfts/${tokenAddress}/tokens/${tokenId}`,
              {
                auth: {
                  username: process.env.INFURA_API_KEY || '',
                  password: process.env.INFURA_API_KEY_SECRET || '',
                },
              }
            );

            infuraData = { ...data };
          } catch (err) {
            console.error(err);
          }

          const stringifiedData = JSON.stringify(infuraData);

          // Cache Infura data for future requests
          await client.HSET(tokenAddress, tokenId, stringifiedData);

          return stringifiedData;
        });

        res.json(data);
      } catch (err) {
        console.error(err);
      }
    }
  );
};
