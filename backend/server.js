require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const errorHandler = require('./middleware/errorMiddleware');

const app = express();
const configuredOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',')
      .map((url) => url.trim())
      .filter(Boolean)
  : [];
const isLocalDevOrigin = (origin) =>
  /^http:\/\/(localhost|127\.0\.0\.1):517[0-9]$/.test(origin || '');
const allowedOrigins = [
  ...new Set([
    ...configuredOrigins,
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
    'http://127.0.0.1:5175',
  ]),
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        isLocalDevOrigin(origin)
      ) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json());
app.get('/api/health', (req, res) =>
  res.json({ success: true, message: 'TaskFlow API is running' })
);
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use((req, res) =>
  res.status(404).json({ success: false, message: 'Route not found' })
);
app.use(errorHandler);

const port = process.env.PORT || 5000;
if (require.main === module)
  connectDB()
    .then(() => app.listen(port, () => console.log(`API listening on ${port}`)))
    .catch((error) => {
      console.error(error.message);
      process.exit(1);
    });
module.exports = app;
