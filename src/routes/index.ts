import { Application } from 'express';
import collections from './collections';
import { RedisClientType } from 'redis';

export default (app: Application, store: RedisClientType) => {
  collections(app, store);
};
