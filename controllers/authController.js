const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const { errorHttp } = require('../middlewares/errorHandler');
const { getJwtSecret } = require('../middlewares/authMiddleware');

function signToken(user) {
  return jwt.sign(
    {
      id: String(user._id),
      email: user.email,
      namaLengkap: user.namaLengkap,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

function formatUser(user) {
  return {
    id: String(user._id),
    namaLengkap: user.namaLengkap,
    email: user.email,
    noTelepon: user.noTelepon,
    role: user.role,
    alamat: user.alamat,
    createdAt: user.createdAt,
  };
}

exports.register = async (req, res, next) => {
  try {
    const { namaLengkap, email, noTelepon, password, peran, role, alamat } = req.body || {};

    if (!namaLengkap || !email || !noTelepon || !password || !alamat) {
      return next(errorHttp(400, 'Semua field wajib (termasuk alamat) harus diisi.'));
    }

    if (String(password).length < 8) {
      return next(errorHttp(400, 'Kata sandi minimal 8 karakter.'));
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return next(errorHttp(409, 'Alamat email sudah terdaftar. Gunakan email lain atau login.'));
    }

    // Catatan akademik: role dipilih saat registrasi untuk memudahkan pengujian RBAC (hapus khusus admin).
    // Pada lingkungan produksi, penetapan role 'admin' wajib dibatasi khusus oleh administrator server.
    const requestedRole = String(role || peran || 'anggota').trim().toLowerCase();
    const allowedRoles = ['anggota', 'petugas', 'admin'];
    const safeRole = allowedRoles.includes(requestedRole) ? requestedRole : 'anggota';

    const hashedPassword = await bcrypt.hash(String(password), 10);

    const user = await User.create({
      namaLengkap: String(namaLengkap).trim(),
      email: normalizedEmail,
      noTelepon: String(noTelepon).trim(),
      password: hashedPassword,
      role: safeRole,
      alamat: {
        jalan: String(alamat.jalan || '').trim(),
        kota: String(alamat.kota || '').trim(),
        kodePos: String(alamat.kodePos || '').trim(),
      },
    });

    const token = signToken(user);

    return res.status(201).json({
      message: 'Registrasi berhasil.',
      token,
      user: formatUser(user),
    });
  } catch (err) {
    return next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return next(errorHttp(400, 'Email dan kata sandi wajib diisi.'));
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return next(errorHttp(401, 'Email atau kata sandi salah.'));
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return next(errorHttp(401, 'Email atau kata sandi salah.'));
    }

    const token = signToken(user);

    return res.status(200).json({
      message: 'Login berhasil.',
      token,
      user: formatUser(user),
    });
  } catch (err) {
    return next(err);
  }
};

exports.me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return next(errorHttp(404, 'Akun pengguna tidak ditemukan.'));
    }
    return res.status(200).json({
      user: formatUser(user),
    });
  } catch (err) {
    return next(err);
  }
};
