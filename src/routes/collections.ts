import { Application } from 'express';
import store from '../store';

export default (app: Application) => {
  app.get('/collections', async (_, res) => {
    try {
      const s = await store();

      res.json(await s.collections.getAll());
    } catch (err) {
      console.error(err);
    }
  });
};
