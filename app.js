require('dotenv').config();
const mongoose = require('mongoose'); 
const express = require('express');
const cors = require('cors');

const logger = require('./middlewares/logger');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const pinjamanRoutes = require('./routes/pinjamanRoute');
const petugasRoutes = require('./routes/petugasRoute');
const authRoutes = require('./routes/authRoute');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Konfigurasi CORS (mendukung multi-origin dipisah koma) ----------
const rawCorsOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((item) => item.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    // Izinkan request tanpa header Origin (Postman, curl, health check)
    if (!origin) return callback(null, true);
    const normalizedOrigin = origin.replace(/\/+$/, '');
    if (
      rawCorsOrigins.length === 0 ||
      rawCorsOrigins.includes('*') ||
      rawCorsOrigins.includes(normalizedOrigin)
    ) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} tidak diizinkan oleh CORS.`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// ---------- Koneksi MongoDB (cached untuk Vercel Serverless) ----------
const mongoUri = process.env.DB_URI || process.env.MONGODB_URI;

let dbCache = global.__mongooseCache;
if (!dbCache) {
  dbCache = global.__mongooseCache = { conn: null, promise: null };
}

async function connectToDatabase() {
  if (dbCache.conn && mongoose.connection.readyState === 1) {
    return dbCache.conn;
  }

  if (!mongoUri) {
    const err = new Error('Variabel environment DB_URI / MONGODB_URI belum diatur.');
    err.status = 500;
    throw err;
  }

  if (!dbCache.promise) {
    dbCache.promise = mongoose
      .connect(mongoUri, { bufferCommands: false })
      .then((m) => m)
      .catch((err) => {
        dbCache.promise = null;
        throw err;
      });
  }

  dbCache.conn = await dbCache.promise;
  return dbCache.conn;
}

// ---------- Middleware global ----------
app.use(logger);
app.use(cors(corsOptions));
app.use(express.json());

// ---------- Route dasar & health check ----------
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Server Express.js berjalan!',
    endpoints: ['/api/health', '/api/auth', '/api/pinjaman', '/api/petugas'],
  });
});

app.get('/api/health', async (req, res) => {
  try {
    await connectToDatabase();
    res.status(200).json({
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      database: 'disconnected',
      message: err.message,
      timestamp: new Date().toISOString(),
    });
  }
});

// Pastikan MongoDB terhubung sebelum masuk ke route API (penting saat cold start Vercel)
app.use(async (req, res, next) => {
  try {
    await connectToDatabase();
    return next();
  } catch (err) {
    return next(err);
  }
});

// ---------- Route per modul ----------
app.use('/auth', authRoutes);
app.use('/api/auth', authRoutes);
app.use('/pinjaman', pinjamanRoutes);
app.use('/petugas', petugasRoutes);
app.use('/api/pinjaman', pinjamanRoutes);
app.use('/api/petugas', petugasRoutes);

// ---------- Handler 404 dan error handler (paling bawah) ----------
app.use(notFoundHandler);
app.use(errorHandler);

// Jalankan HTTP listener hanya saat dijalankan lokal (bukan di Vercel Serverless)
if (!process.env.VERCEL && require.main === module) {
  connectToDatabase()
    .then(() => {
      console.log('Terhubung ke MongoDB');
      app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
    })
    .catch((err) => {
      console.error('Gagal terhubung:', err.message);
    });
}

module.exports = app;