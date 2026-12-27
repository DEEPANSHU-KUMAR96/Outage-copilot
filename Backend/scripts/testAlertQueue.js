import { connectRedis } from '../src/config/redis.js';
import { queueTelegramAlert } from '../src/services/alertService.js';

const run = async () => {
  await connectRedis();
  await queueTelegramAlert('🧪 Alert queue test', `test-${Date.now()}`);
  console.log('Test alert queued successfully');
  process.exit(0);
};

run();