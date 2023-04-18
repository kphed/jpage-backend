import { Application } from 'express';
import collections from './collections';

export default (app: Application) => {
  collections(app);
};
