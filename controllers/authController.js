const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const Petugas = require('../models/petugasModel');
const { errorHttp } = require('../middlewares/errorHandler');
const { getJwtSecret } = require('../middlewares/authMiddleware');

function signToken(user) {
  return jwt.sign(
    {
      id: String(user._id),
      email: user.email,
      namaLengkap: user.namaLengkap,
      role: user.role,
      ...(user.kode ? { kode: user.kode } : {}),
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
    kode: user.kode || null,
    alamat: user.alamat || null,
    createdAt: user.createdAt,
  };
}

exports.register = async (req, res, next) => {
  try {
    const { namaLengkap, email, noTelepon, password, peran, role, kode, alamat } = req.body || {};

    if (!namaLengkap || !email || !noTelepon || !password) {
      return next(errorHttp(400, 'Semua field wajib harus diisi.'));
    }

    if (String(password).length < 8) {
      return next(errorHttp(400, 'Kata sandi minimal 8 karakter.'));
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return next(errorHttp(409, 'Alamat email sudah terdaftar. Gunakan email lain atau login.'));
    }

    // Catatan akademik: role dipilih saat registrasi untuk memudahkan pengujian RBAC (akses penuh khusus petugas).
    // Pada lingkungan produksi, penetapan role 'petugas' wajib dibatasi khusus oleh pengelola server.
    const requestedRole = String(role || peran || 'anggota').trim().toLowerCase();
    const allowedRoles = ['anggota', 'petugas'];
    const safeRole = allowedRoles.includes(requestedRole) ? requestedRole : 'anggota';
    const trimmedNama = String(namaLengkap).trim();

    let normalizedKode;
    let sanitizedAlamat;
    if (safeRole === 'petugas') {
      normalizedKode = String(kode || '').trim().toUpperCase();
      if (!normalizedKode) {
        return next(errorHttp(400, 'Kode petugas wajib diisi untuk role petugas.'));
      }
      if (normalizedKode.length < 3 || !/^[A-Z0-9-]+$/.test(normalizedKode)) {
        return next(
          errorHttp(
            400,
            'Kode petugas minimal 3 karakter dan hanya boleh huruf kapital, angka, serta tanda hubung (-).'
          )
        );
      }

      const existingUserKode = await User.findOne({ kode: normalizedKode });
      if (existingUserKode) {
        return next(errorHttp(409, `Kode petugas "${normalizedKode}" sudah digunakan oleh akun lain.`));
      }

      const existingPetugas = await Petugas.findOne({ kode: normalizedKode });
      if (existingPetugas) {
        return next(
          errorHttp(409, `Kode petugas "${normalizedKode}" sudah terdaftar di data petugas.`)
        );
      }
    } else {
      const jalan = String(alamat?.jalan || '').trim();
      const kota = String(alamat?.kota || '').trim();
      const kodePos = String(alamat?.kodePos || '').trim();
      if (!jalan || !kota || !kodePos) {
        return next(
          errorHttp(400, 'Alamat lengkap (jalan, kota, dan kode pos) wajib diisi untuk anggota.')
        );
      }
      sanitizedAlamat = { jalan, kota, kodePos };
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    const userData = {
      namaLengkap: trimmedNama,
      email: normalizedEmail,
      noTelepon: String(noTelepon).trim(),
      password: hashedPassword,
      role: safeRole,
    };

    if (normalizedKode) {
      userData.kode = normalizedKode;
    }
    if (sanitizedAlamat) {
      userData.alamat = sanitizedAlamat;
    }

    const user = await User.create(userData);

    // Sinkronkan akun petugas ke koleksi `petugas` di MongoDB agar langsung tampil di /petugas & dropdown pinjaman
    if (safeRole === 'petugas') {
      try {
        await Petugas.create({ kode: normalizedKode, nama: trimmedNama });
      } catch (petugasErr) {
        await User.findByIdAndDelete(user._id);
        return next(petugasErr);
      }
    }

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
