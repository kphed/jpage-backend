import { RedisClientType } from 'redis';

const get = (client: RedisClientType) => () => client.get('factory');

const set = (client: RedisClientType) => (factory: string) =>
  client.set('factory', factory);

export default (client: RedisClientType) => ({
  get: get(client),
  set: set(client),
});
