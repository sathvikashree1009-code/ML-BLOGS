const mongoose = require('mongoose');
const User = require('../models/User');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    // Grandfather accounts created before email OTP verification existed:
    // they never went through the OTP flow, so mark them verified instead of locking them out.
    try {
      const result = await User.updateMany(
        { verificationRequired: { $ne: true }, isVerified: { $ne: true } },
        { $set: { isVerified: true, verificationRequired: false } }
      );
      if (result.modifiedCount) {
        console.log(`Grandfathered ${result.modifiedCount} legacy account(s) as verified`);
      }
    } catch (migrationErr) {
      console.error('Legacy account migration skipped:', migrationErr.message);
    }
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
