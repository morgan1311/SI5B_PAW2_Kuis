const mongoose = require('mongoose');

const alamatSchema = new mongoose.Schema(
  {
    jalan: {
      type: String,
      required: [true, 'alamat.jalan wajib diisi'],
      trim: true,
    },
    kota: {
      type: String,
      required: [true, 'alamat.kota wajib diisi'],
      trim: true,
    },
    kodePos: {
      type: String,
      required: [true, 'alamat.kodePos wajib diisi'],
      trim: true,
    },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema({
  namaLengkap: {
    type: String,
    required: [true, 'namaLengkap wajib diisi'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'email wajib diisi'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  noTelepon: {
    type: String,
    required: [true, 'noTelepon wajib diisi'],
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'password wajib diisi'],
    select: false,
  },
  role: {
    type: String,
    enum: {
      values: ['anggota', 'petugas', 'admin'],
      message: 'Role harus salah satu dari: anggota, petugas, admin',
    },
    default: 'anggota',
  },
  alamat: {
    type: alamatSchema,
    required: [true, 'alamat wajib diisi'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', userSchema);
