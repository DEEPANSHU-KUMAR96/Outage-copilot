import { sendTelegramMessage } from '../src/providers/telegram.provider.js';
import { config } from '../src/config/config.js';

const run = async () => {
  try {
    await sendTelegramMessage(config.TELEGRAM_CHAT_IDS[0], '✅ Outage Copilot: Telegram alerts working');
    console.log('Success: Telegram message sent');
  } catch (error) {
    console.log('Failed:', error.message);
  }
};

run();