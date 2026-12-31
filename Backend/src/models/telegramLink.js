import mongoose from 'mongoose';

const telegramLinkSchema = new mongoose.Schema({
  tokenHash: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  // MongoDB deletes the document by itself once this time has passed
  expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
});

 const TelegramLink = mongoose.model('TelegramLink', telegramLinkSchema);

export default TelegramLink;