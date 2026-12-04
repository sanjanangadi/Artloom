const mongoose = require('mongoose');

/**
 * Connects the Express backend to MongoDB Atlas using Mongoose.
 * Reads the connection string from the MONGODB_URI environment variable.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is missing. Please add it to server/.env');
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}

module.exports = connectDB;
