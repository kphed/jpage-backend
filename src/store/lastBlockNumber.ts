import { RedisClientType } from 'redis';

const get = (client: RedisClientType) => () => client.get('lastBlockNumber');

const set = (client: RedisClientType) => (lastBlockNumber: string) =>
  client.set('lastBlockNumber', lastBlockNumber);

export default (client: RedisClientType) => ({
  get: get(client),
  set: set(client),
});
