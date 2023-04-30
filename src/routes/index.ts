import collections from './collections';
import { RedisClientType } from 'redis';

export default (app: any, store: RedisClientType) => {
  collections(app, store);
};
