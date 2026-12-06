import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    // Connect to MongoDB Atlas using the secret URI from .env
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    // Stop the server with failure code 1 if database cannot connect
    process.exit(1);
  }
};

export default connectDB;