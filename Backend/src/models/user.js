import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Accounts created with Google have no password
    passwordHash: { type: String, select: false },
    // sparse: users without a googleId do not clash with each other
    googleId: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);

export default User;