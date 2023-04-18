import { RedisClientType } from 'redis';

const set = (client: RedisClientType) => (collection: string, book: string) =>
  client.hSet('collections', collection, book);

const length = (client: RedisClientType) => () => client.hLen('collections');

export default (client: RedisClientType) => ({
  set: set(client),
  length: length(client),
});
