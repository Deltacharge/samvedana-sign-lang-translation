import mongoose from 'mongoose';

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.warn('⚠️  MONGO_URI not set — skipping MongoDB connection. Auth routes will be unavailable.');
    return;
  }
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected');
  } catch (error) {
    console.error('⚠️  MongoDB connection failed:', error.message);
    console.warn('   Server will continue running without database support.');
    // Non-fatal: do not call process.exit(1)
  }
};

export default connectDB;
