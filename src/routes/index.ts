import { RedisClientType } from 'redis';
import collections from './collections';
import market from './market';

export default (app: any, store: RedisClientType) => {
  app.get('/status', (req: any, res: any, next: any) => {
    res.send(200);

    next();
  });

  collections(app, store);
  market(app, store);
};
