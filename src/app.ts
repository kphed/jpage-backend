import * as dotenv from 'dotenv';

dotenv.config();

import restify from 'restify';
import corsMiddleware from 'restify-cors-middleware2';
import routes from './routes';
import store from './store';

const app = restify.createServer({
  maxParamLength: 800,
});
const PORT: string | number = process.env.PORT || 3001;
const cors = corsMiddleware({
  preflightMaxAge: 5, //Optional
  origins: ['localhost:8080', 'http://localhost:8080', 'https://j.page'],
});

app.use(restify.plugins.acceptParser(app.acceptable));

// Apply cors middleware
app.pre(cors.preflight);
app.use(cors.actual);

app.use(
  restify.plugins.throttle({
    // Max concurrent requests
    burst: 10,
    // Max 1 request per second
    rate: 1,
    // Throttle by IP address
    ip: true,
  })
);

// https://www.pingdom.com/blog/can-gzip-compression-really-improve-web-performance/#:~:text=Gzip%20is%20a%20fast%20and,insights%20into%20your%20website's%20performance.
// Lower compression level = faster (6 is default)
app.use(restify.plugins.gzipResponse({ level: 1 }));

(async () => {
  routes(app, await store());
})();

app.listen(PORT, () => {
  console.log('SERVER IS UP ON PORT:', PORT);
});
