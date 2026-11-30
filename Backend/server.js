require('dotenv').config();

const express = require('express');
const { MongoClient } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;
const mongoUri = process.env.MONGODB_URI;

app.get('/api', (req, res) => {
  res.send('Get api working');
});

async function startServer() {
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not set. Add it to Backend/.env.');
  }

  const client = new MongoClient(mongoUri);

  try {
    await client.connect();
    console.log('MongoDb connected successfully');

    app.listen(port, () => {
      console.log(`Server running on ${port}`);
    });
  } catch (error) {
    await client.close();
    throw error;
  }
}

startServer().catch((error) => {
  console.error('Unable to start server:', error);
  process.exitCode = 1;
});
