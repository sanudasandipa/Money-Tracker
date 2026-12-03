require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const { PORT = 5000, MONGO_URI, JWT_SECRET, CLIENT_ORIGIN, NODE_ENV, VERCEL } = process.env;

const hasValidConfig = () => Boolean(MONGO_URI && JWT_SECRET && JWT_SECRET.length >= 32);

let cached = global.__mongooseCache;
if (!cached) {
  cached = global.__mongooseCache = { conn: null, promise: null };
}

async function connectDB() {
  if (!MONGO_URI) {
    throw new Error('Missing MONGO_URI environment variable');
  }
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGO_URI, { bufferCommands: false })
      .then((m) => m)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

const corsOrigin = CLIENT_ORIGIN
  ? CLIENT_ORIGIN.split(',').map((o) => o.trim())
  : VERCEL
    ? true
    : 'http://localhost:5173';

app.use(helmet());
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
app.use(mongoSanitize());

const limiter = (windowMs, max) =>
  rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many requests, try again later.' } });

app.use('/api', limiter(15 * 60 * 1000, 600));
app.use('/api/auth/login', limiter(15 * 60 * 1000, 20));
app.use('/api/auth/register', limiter(60 * 60 * 1000, 10));

// CSRF defence in depth: cookies are SameSite=Strict, and every state-changing
// request must carry a custom header that cross-site forms cannot send.
app.use('/api', (req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && req.get('X-Requested-With') !== 'XMLHttpRequest') {
    return res.status(403).json({ message: 'Blocked request' });
  }
  next();
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use('/api', async (_req, res, next) => {
  if (!hasValidConfig()) {
    console.error('Missing MONGO_URI or JWT_SECRET (min 32 chars).');
    return res.status(500).json({ message: 'Server configuration error' });
  }
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/expenses', require('./routes/expenses'));
app.use('/api/reviews', require('./routes/reviews'));

// Serve the built React app in production (single origin = simplest + safest cookies)
const dist = path.join(__dirname, '../../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use('/api', (_req, res) => res.status(404).json({ message: 'Not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

if (require.main === module) {
  if (!hasValidConfig()) {
    console.error('Missing MONGO_URI or JWT_SECRET (min 32 chars). Check server/.env');
    process.exit(1);
  }
  connectDB()
    .then(() => app.listen(PORT, () => console.log(`API running on :${PORT} (${NODE_ENV || 'dev'})`)))
    .catch((e) => {
      console.error('MongoDB connection failed', e.message);
      process.exit(1);
    });
}

module.exports = app;
