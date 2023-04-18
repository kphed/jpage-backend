import { createClient, RedisClientType } from 'redis';

let client: RedisClientType | null;

const REDIS_SERVER =
  process.env.NODE_ENV !== 'production'
    ? 'redis://localhost:6379'
    : process.env.REDIS_SERVER;

export default async () => {
  if (!client) {
    client = createClient({
      url: REDIS_SERVER,
    });

    client.on('error', (err: Error) => console.log('Redis Client Error', err));

    await client.connect();
  }

  return client;
};
