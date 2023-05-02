import * as dotenv from 'dotenv';

dotenv.config();

import restify from 'restify';
import corsMiddleware from 'restify-cors-middleware2';
import routes from './routes';
import store from './store';

const app = restify.createServer();
const PORT: string | number = process.env.PORT || 3001;
const cors = corsMiddleware({
  preflightMaxAge: 5, //Optional
  origins: ['http://localhost:8080', 'https://j.page'],
});

// Apply cors middleware
app.pre(cors.preflight);
app.use(cors.actual);

app.use(
  restify.plugins.throttle({
    // Max concurrent requests
    burst: 5,
    // Max 1 request per second
    rate: 0.5,
    // Throttle by IP address
    ip: true,
  })
);

app.use(restify.plugins.acceptParser(app.acceptable));

// https://www.pingdom.com/blog/can-gzip-compression-really-improve-web-performance/#:~:text=Gzip%20is%20a%20fast%20and,insights%20into%20your%20website's%20performance.
// Lower compression level = faster (6 is default)
app.use(restify.plugins.gzipResponse({ level: 1 }));

(async () => {
  routes(app, await store());
})();

app.listen(PORT, () => {
  console.log('SERVER IS UP ON PORT:', PORT);
});
