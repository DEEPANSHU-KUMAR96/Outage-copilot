import app from "./src/app.js";
import { config } from "./src/config/config.js";
import connectDB from "./src/config/database.js";
import { logger } from "./src/utils/logger.js";
import { connectRedis } from "./src/config/redis.js";
import { startEmailWorker } from "./src/workers/emailWorker.js";
import { startStatusWorker } from "./src/workers/statusWorker.js";
import { scheduleStatusChecks } from "./src/queues/statusQueue.js";
import { startAlertWorker } from "./src/workers/alertWorker.js";

await connectDB();
await connectRedis();
startEmailWorker();
startStatusWorker();
startAlertWorker();
await scheduleStatusChecks();

const PORT = config.PORT;

app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
});
