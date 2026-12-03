require('dotenv').config();

const mongoose = require('mongoose');

async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not set. Add it to Backend/.env.');
  }

  await mongoose.connect(mongoUri);
  console.log('MongoDB connected successfully');
}

module.exports = connectDB;
