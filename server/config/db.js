import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const connUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/resumeforge';
    console.log(`[Database] Attempting connection to ${connUri}...`);
    
    // Set a lower timeout so the server doesn't hang forever if MongoDB is offline
    const options = {
      serverSelectionTimeoutMS: 5000,
    };
    
    const conn = await mongoose.connect(connUri, options);
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`[Database] Connection Error: ${error.message}`);
    console.warn('[Database] WARNING: Running server in local-mock database fallback mode. Resumes will be stored in-memory.');
    return false;
  }
};

export default connectDB;
