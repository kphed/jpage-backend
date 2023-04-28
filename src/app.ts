import * as dotenv from 'dotenv';

dotenv.config();

import express, { Application } from 'express';
import cors from 'cors';
import routes from './routes';

const app: Application = express();
const PORT: string | number = process.env.PORT || 3001;

app.use(
  cors({
    origin: 'http://localhost:8080',
    optionsSuccessStatus: 200,
  })
);

routes(app);

app.listen(PORT, (): void => {
  console.log('SERVER IS UP ON PORT:', PORT);
});
