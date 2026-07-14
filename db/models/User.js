import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    preferences: { type: [String], default: [] },
    subscription: {
      plan: { type: String, enum: ['free', 'plus'], default: 'free' },
      status: {
        type: String,
        enum: ['inactive', 'active', 'trialing', 'past_due', 'canceled'],
        default: 'inactive'
      },
      startedAt: Date,
      currentPeriodEnd: Date
    },
    stripeCustomerId: { type: String, select: false },
    stripeSubscriptionId: { type: String, select: false }
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);

export default User;
