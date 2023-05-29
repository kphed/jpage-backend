import { RedisClientType } from 'redis';
import collections from './collections';
import market from './market';
import contracts from './contracts';
import accounts from './accounts';

export default (app: any, store: RedisClientType) => {
  collections(app, store);
  market(app, store);
  contracts(app, store);
  accounts(app, store);

  app.get('/status', (req: any, res: any, next: any) => {
    res.send(200);

    next();
  });
};
