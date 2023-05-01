import { RedisClientType } from 'redis';
import collections from './collections';
import market from './market';

export default (app: any, store: RedisClientType) => {
  collections(app, store);
  market(app, store);
};
