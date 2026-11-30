require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const app = express();
const errorHandler = require('./middleware/errorMiddleware');
const taskRoutes = require('./routes/taskRoutes');

// Middleware
app.use(express.json());
app.use(helmet());
const port = process.env.PORT || 3000;

app.get('/api', (req, res) => {
  res.send('Get api working');
});
app.use('/api/tasks', taskRoutes);
app.use(errorHandler);

async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not set. Add it to Backend/.env.');
  }

  await mongoose.connect(mongoUri);
  console.log('MongoDb connected successfully');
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
