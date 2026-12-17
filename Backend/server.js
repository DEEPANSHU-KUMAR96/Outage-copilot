import app from "./src/app.js";
import {config} from './src/config/config.js';
import connectDB from './src/config/database.js';
import { logger } from './src/utils/logger.js';

connectDB();

const PORT = config.PORT;

app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
});