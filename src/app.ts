import * as dotenv from 'dotenv';

dotenv.config();

import restify from 'restify';
import corsMiddleware from 'restify-cors-middleware2';
import routes from './routes';
import store from './store';

const app = restify.createServer({
  name: 'Moonbase Backend',
  version: '1.0.0',
});
const PORT: string | number = process.env.PORT || 3001;

app.use(restify.plugins.acceptParser(app.acceptable));

const cors = corsMiddleware({
  origins: ['http://localhost:8080'],
});

app.use(cors.actual);

const configureRoutes = async () => {
  routes(app, await store());
};

configureRoutes();

app.listen(PORT, (): void => {
  console.log('SERVER IS UP ON PORT:', PORT);
});
