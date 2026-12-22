const jwt = require('jsonwebtoken');
const { errorHttp } = require('./errorHandler');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'dev_jwt_secret_change_in_env';
}

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return next(errorHttp(401, 'Akses ditolak: Token JWT tidak ditemukan. Silakan login terlebih dahulu.'));
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(errorHttp(401, 'Akses ditolak: Token JWT kosong.'));
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(errorHttp(401, 'Sesi berakhir: Token JWT telah kedaluwarsa. Silakan login kembali.'));
    }
    return next(errorHttp(401, 'Akses ditolak: Token JWT tidak valid.'));
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(errorHttp(401, 'Autentikasi diperlukan.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        errorHttp(
          403,
          `Akses dilarang: Tindakan ini hanya diizinkan untuk role ${allowedRoles.join(' / ')}.`
        )
      );
    }

    return next();
  };
}

function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next();
  }

  try {
    req.user = jwt.verify(token, getJwtSecret());
  } catch {
    req.user = undefined;
  }
  return next();
}

module.exports = { verifyToken, optionalAuth, requireRole, getJwtSecret };
