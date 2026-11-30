require('dotenv').config();

const mongoose = require('mongoose');
const app = require('./app');
const port = process.env.PORT || 3000;

async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not set. Add it to Backend/.env.');
  }

  await mongoose.connect(mongoUri);
  console.log('MongoDB connected successfully');
}

async function startServer() {
  await connectDB();

  app.listen(port, () => {
    console.log(`Server running on ${port}`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start server:', error);
  process.exitCode = 1;
});
