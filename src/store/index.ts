import { createClient, RedisClientType } from 'redis';
import collections from './collections';
import factory from './factory';
import lastBlockNumber from './lastBlockNumber';

let client: RedisClientType | null;

const REDIS_SERVER = process.env.REDIS_SERVER || 'redis://localhost:6379';

export default async () => {
  if (!client) {
    client = createClient({
      url: REDIS_SERVER,
    });

    client.on('error', (err: Error) => console.log('Redis Client Error', err));

    await client.connect();
  }

  return {
    client,
    collections: collections(client),
    factory: factory(client),
    lastBlockNumber: lastBlockNumber(client),
  };
};
