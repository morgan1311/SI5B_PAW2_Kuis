/**
 * Modul validasi sisi klien (Kuis 3 - Form & Validasi).
 * Menggunakan kunci dot-notation untuk field bersarang (contoh: 'alamat.kota', 'jaminan.jenis')
 * sehingga pesan error mudah dipetakan ke input terkait.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^(?:\+62|62|0)8[1-9][0-9]{6,10}$/;
const POSTAL_REGEX = /^[0-9]{5}$/;
const NO_PINJAMAN_REGEX = /^[A-Za-z0-9-]+$/;
const KODE_PETUGAS_REGEX = /^[A-Z0-9-]+$/;

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

export function getPasswordStrength(password) {
  const value = String(password || '');
  if (!value) {
    return { score: 0, label: 'Belum diisi', tone: 'neutral' };
  }

  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/[0-9]/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;

  if (score <= 1) return { score: 1, label: 'Lemah', tone: 'weak' };
  if (score === 2) return { score: 2, label: 'Cukup', tone: 'fair' };
  if (score === 3) return { score: 3, label: 'Baik', tone: 'good' };
  return { score: 4, label: 'Kuat', tone: 'strong' };
}

export function validateRegisterForm(values) {
  const errors = {};

  const nama = String(values.namaLengkap || '').trim();
  if (!nama) {
    errors.namaLengkap = 'Nama lengkap wajib diisi.';
  } else if (nama.length < 3) {
    errors.namaLengkap = 'Nama lengkap minimal 3 karakter.';
  }

  const email = String(values.email || '').trim();
  if (!email) {
    errors.email = 'Alamat email wajib diisi.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Format email tidak valid (contoh: nama@domain.com).';
  }

  const telepon = String(values.noTelepon || '').trim().replace(/[\s-]/g, '');
  if (!telepon) {
    errors.noTelepon = 'Nomor telepon wajib diisi.';
  } else if (!PHONE_REGEX.test(telepon)) {
    errors.noTelepon = 'Gunakan format nomor HP Indonesia yang valid (contoh: 081234567890).';
  }

  const password = String(values.password || '');
  if (!password) {
    errors.password = 'Kata sandi wajib diisi.';
  } else if (password.length < 8) {
    errors.password = 'Kata sandi minimal 8 karakter.';
  } else if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    errors.password = 'Kata sandi wajib mengandung minimal 1 huruf kapital dan 1 angka.';
  }

  const konfirmasi = String(values.konfirmasiPassword || '');
  if (!konfirmasi) {
    errors.konfirmasiPassword = 'Konfirmasi kata sandi wajib diisi.';
  } else if (konfirmasi !== password) {
    errors.konfirmasiPassword = 'Konfirmasi kata sandi tidak cocok dengan kata sandi.';
  }

  if (!values.peran) {
    errors.peran = 'Pilih peran pengguna.';
  }

  if (values.peran === 'petugas') {
    const kode = String(values.kode || '').trim().toUpperCase();
    if (!kode) {
      errors.kode = 'Kode petugas wajib diisi.';
    } else if (kode.length < 3) {
      errors.kode = 'Kode petugas minimal 3 karakter (contoh: PTG01).';
    } else if (!KODE_PETUGAS_REGEX.test(kode)) {
      errors.kode = 'Kode hanya boleh huruf kapital, angka, dan tanda hubung (-).';
    }
  } else {
    // Validasi state bersarang: alamat.* (khusus role anggota)
    const jalan = String(values.alamat?.jalan || '').trim();
    if (!jalan) {
      errors['alamat.jalan'] = 'Alamat jalan wajib diisi.';
    } else if (jalan.length < 5) {
      errors['alamat.jalan'] = 'Alamat jalan minimal 5 karakter.';
    }

    const kota = String(values.alamat?.kota || '').trim();
    if (!kota) {
      errors['alamat.kota'] = 'Kota / kabupaten wajib diisi.';
    } else if (kota.length < 3) {
      errors['alamat.kota'] = 'Nama kota minimal 3 karakter.';
    }

    const kodePos = String(values.alamat?.kodePos || '').trim();
    if (!kodePos) {
      errors['alamat.kodePos'] = 'Kode pos wajib diisi.';
    } else if (!POSTAL_REGEX.test(kodePos)) {
      errors['alamat.kodePos'] = 'Kode pos harus terdiri dari tepat 5 digit angka.';
    }
  }

  if (!values.setujuSyarat) {
    errors.setujuSyarat = 'Anda harus menyetujui ketentuan penggunaan terlebih dahulu.';
  }

  return errors;
}

export function validatePinjamanForm(values, options = {}) {
  const { validateStatus = false } = options;
  const errors = {};

  const noPinjaman = String(values.noPinjaman || '').trim();
  if (!noPinjaman) {
    errors.noPinjaman = 'Nomor pinjaman wajib diisi.';
  } else if (noPinjaman.length < 4) {
    errors.noPinjaman = 'Nomor pinjaman minimal 4 karakter (contoh: PNJ-001).';
  } else if (!NO_PINJAMAN_REGEX.test(noPinjaman)) {
    errors.noPinjaman = 'Hanya boleh huruf, angka, dan tanda hubung (-).';
  }

  const namaAnggota = String(values.namaAnggota || '').trim();
  if (!namaAnggota) {
    errors.namaAnggota = 'Nama anggota wajib diisi.';
  } else if (namaAnggota.length < 3) {
    errors.namaAnggota = 'Nama anggota minimal 3 karakter.';
  }

  const rawJumlah = String(values.jumlah ?? '').trim();
  const parsedJumlah = Number(rawJumlah);
  if (!rawJumlah) {
    errors.jumlah = 'Jumlah pinjaman wajib diisi.';
  } else if (!Number.isFinite(parsedJumlah)) {
    errors.jumlah = 'Jumlah pinjaman harus berupa angka yang valid.';
  } else if (parsedJumlah < 100000) {
    errors.jumlah = 'Jumlah pinjaman minimal Rp 100.000.';
  }

  if (validateStatus) {
    const allowedStatus = ['belum lunas', 'lunas'];
    if (!values.status || !allowedStatus.includes(String(values.status).toLowerCase())) {
      errors.status = 'Pilih status pinjaman yang valid (Belum Lunas / Lunas).';
    }
  }

  if (!values.petugasId) {
    errors.petugasId = 'Petugas penanggung jawab wajib dipilih.';
  }

  // Validasi state bersarang: jaminan.*
  const jenisJaminan = String(values.jaminan?.jenis || '').trim();
  if (!jenisJaminan) {
    errors['jaminan.jenis'] = 'Jenis jaminan wajib diisi.';
  } else if (jenisJaminan.length < 3) {
    errors['jaminan.jenis'] = 'Jenis jaminan minimal 3 karakter (contoh: BPKB Motor, Sertifikat).';
  }

  const ketJaminan = String(values.jaminan?.keterangan || '').trim();
  if (!ketJaminan) {
    errors['jaminan.keterangan'] = 'Keterangan jaminan wajib diisi.';
  } else if (ketJaminan.length < 5) {
    errors['jaminan.keterangan'] = 'Keterangan jaminan minimal 5 karakter.';
  }

  return errors;
}

export function validatePetugasForm(values) {
  const errors = {};

  const kode = String(values.kode || '').trim().toUpperCase();
  if (!kode) {
    errors.kode = 'Kode petugas wajib diisi.';
  } else if (kode.length < 3) {
    errors.kode = 'Kode petugas minimal 3 karakter (contoh: PTG01).';
  } else if (!KODE_PETUGAS_REGEX.test(kode)) {
    errors.kode = 'Kode hanya boleh huruf kapital, angka, dan tanda hubung (-).';
  }

  const nama = String(values.nama || '').trim();
  if (!nama) {
    errors.nama = 'Nama petugas wajib diisi.';
  } else if (nama.length < 3) {
    errors.nama = 'Nama petugas minimal 3 karakter.';
  }

  return errors;
}

export function validateLoginForm(values) {
  const errors = {};

  const email = String(values.email || '').trim();
  if (!email) {
    errors.email = 'Alamat email wajib diisi.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Format email tidak valid.';
  }

  const password = String(values.password || '');
  if (!password) {
    errors.password = 'Kata sandi wajib diisi.';
  } else if (password.length < 8) {
    errors.password = 'Kata sandi minimal 8 karakter.';
  }

  return errors;
}
