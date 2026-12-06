import dotenv from 'dotenv';
import { createApp } from './app';
import { loadConfig } from './config';

dotenv.config();

const config = loadConfig();
const app = createApp(config);

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`API Gateway listening on port ${config.port}`);
});
