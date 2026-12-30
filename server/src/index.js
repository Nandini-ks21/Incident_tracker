require('dotenv').config({ quiet: true });
const app = require('./app');
const connectDB = require('./config/db');

const { PORT = 5000, MONGODB_URI, JWT_SECRET } = process.env;

async function start() {
  if (!MONGODB_URI || !JWT_SECRET) {
    throw new Error('MONGODB_URI and JWT_SECRET must be set in server/.env');
  }
  await connectDB(MONGODB_URI);
  app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
}

start().catch((err) => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});
