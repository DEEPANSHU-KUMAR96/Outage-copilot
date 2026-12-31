import mongoose from 'mongoose';
import { connectDB } from '../src/config/database.js';
import { connectRedis, redis } from '../src/config/redis.js';
import { queueTelegramAlert } from '../src/services/alertService.js';

const run = async () => {
  await connectDB();
  await connectRedis();

  const recipients = await queueTelegramAlert('🧪 Alert queue test', `test-${Date.now()}`);
  console.log(
    recipients > 0
      ? `Queued for ${recipients} recipient(s). See the logs of the Telegram poller and database.`
      : 'No recipients found. Connect Telegram first (or set TELEGRAM_CHAT_IDS).'
  );

  await mongoose.disconnect();
  await redis.quit();
};

run().catch((error) => {
  console.error('Failed:', error.message);
  process.exit(1);
});