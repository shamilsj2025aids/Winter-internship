require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const port = process.env.PORT || 3000;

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
