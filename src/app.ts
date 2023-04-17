import * as dotenv from 'dotenv';

dotenv.config();

import express, { Application } from 'express';
import routes from './routes';
import viem from './contracts/viem';

const app: Application = express();
const PORT: string | number = process.env.PORT || 3001;
const client = viem(process.env.RPC_URL);

routes(app, client);

app.listen(PORT, (): void => {
  console.log('SERVER IS UP ON PORT:', PORT);
});
