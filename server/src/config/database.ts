import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/brand-ecommerce';
    
    const conn = await mongoose.connect(mongoURI);
    
    console.log(`✅ MongoDB 连接成功：${conn.connection.host}`);
  } catch (error) {
    console.error('❌ MongoDB 连接失败:', error);
    process.exit(1);
  }
};
