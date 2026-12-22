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
      values: ['anggota', 'petugas'],
      message: 'Role harus salah satu dari: anggota, petugas',
    },
    default: 'anggota',
  },
  kode: {
    type: String,
    trim: true,
    uppercase: true,
    unique: true,
    sparse: true,
    required: [
      function () {
        return this.role === 'petugas';
      },
      'kode wajib diisi untuk role petugas',
    ],
  },
  alamat: {
    type: alamatSchema,
    required: [
      function () {
        return this.role === 'anggota';
      },
      'alamat wajib diisi untuk role anggota',
    ],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', userSchema);
