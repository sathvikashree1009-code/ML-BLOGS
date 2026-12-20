const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    fullName: { type: String, default: '', trim: true },
    username: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['user', 'admin', 'banned'], default: 'user' },
    skillLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    avatar: { type: String, default: '' },
    contact: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    githubUsername: { type: String, default: '' },
    website: { type: String, default: '' },
    location: { type: String, default: '' },
    bio: { type: String, default: '' },

    // Email verification (OTP flow)
    isVerified: { type: Boolean, default: false },
    // New registrations set this to true. Legacy accounts are grandfathered on server start.
    verificationRequired: { type: Boolean, default: true },
    // Only a SHA-256 hash of the OTP is stored, never the code itself.
    verifyOtpHash: { type: String, select: false },
    verifyOtpExpiry: { type: Date, select: false },
    verifyOtpAttempts: { type: Number, default: 0, select: false },
    verifyOtpLastSentAt: { type: Date, select: false },

    // Password reset (link token). Only a SHA-256 hash of the token is stored.
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpiry: { type: Date, select: false },

    readHistory: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Blog' }],
    likedTags: [String],
    bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Blog' }],
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);
