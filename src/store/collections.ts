import { RedisClientType } from 'redis';

const get = (client: RedisClientType) => (collection: string) =>
  client.hGet('collections', collection);

const getAll = (client: RedisClientType) => () => client.hGetAll('collections');

const set = (client: RedisClientType) => (collection: string, book: string) =>
  client.hSet('collections', collection, book);

const length = (client: RedisClientType) => () => client.hLen('collections');

export default (client: RedisClientType) => ({
  set: set(client),
  length: length(client),
  get: get(client),
  getAll: getAll(client),
});
