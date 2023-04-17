import { createClient, RedisClientType } from 'redis';

let client: RedisClientType | null;

export default async () => {
  if (!client) {
    client = createClient();

    client.on('error', (err: Error) => console.log('Redis Client Error', err));

    await client.connect();
  }

  return client;
};
