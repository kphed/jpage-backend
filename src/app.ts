import * as dotenv from 'dotenv';

dotenv.config();

import express, { Application, Request, Response } from 'express';
import { PublicClient } from 'viem';
import viem from './contracts/viem';
import { filterCreateBookEvents } from './contracts/moonBookFactory';

const app: Application = express();
const PORT: string | number = process.env.PORT || 3001;
const client: PublicClient = viem(
  process.env.RPC_URL || 'http://localhost:8545'
);

const getEvents = async () => {
  await filterCreateBookEvents(client);
};

getEvents();

app.use('/', (req: Request, res: Response): void => {
  res.send('Hello world!');
});

app.listen(PORT, (): void => {
  console.log('SERVER IS UP ON PORT:', PORT);
});
