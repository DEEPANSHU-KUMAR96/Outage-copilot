import app from "./src/app.js";
import {config} from './src/config/config.js';
import connectDB from './src/config/database.js';
import { logger } from './src/utils/logger.js';
import { connectRedis } from './src/config/redis.js';

connectDB();
await connectRedis();

const PORT = config.PORT;

app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
});