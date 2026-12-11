const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { upload } = require('../utils/upload');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

/**
 * Validasi CSRF secara manual — dipakai untuk multipart/form-data
 * karena body-parser tidak berjalan pada request file upload.
 */
function verifyCsrfManual(req, res, next) {
  const sent = Buffer.from(String(req.body._csrf || ''));
  const expected = Buffer.from(req.session.csrf || '');
  const valid =
    sent.length > 0 &&
    sent.length === expected.length &&
    crypto.timingSafeEqual(sent, expected);
  if (!valid) {
    if (req.file && req.file.path) {
      fs.unlink(req.file.path, () => {});
    }
    const err = new Error('Sesi formulir kedaluwarsa. Muat ulang halaman lalu coba lagi.');
    err.status = 403;
    return next(err);
  }
  next();
}

/**
 * GET /profile
 * Halaman pengaturan profil milik user yang sedang login
 */
router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.render('profile/index', {
      title: 'Profil & Pengaturan',
      active: 'profile',
      errors: [],
      success: null,
    });
  })
);

/**
 * POST /profile/change-password
 * Ubah password sendiri (semua role)
 */
router.post(
  '/change-password',
  asyncHandler(async (req, res) => {
    const currentPassword = String(req.body.current_password || '');
    const newPassword = String(req.body.new_password || '');
    const confirmPassword = String(req.body.confirm_password || '');

    const errors = [];

    if (!currentPassword) errors.push('Password saat ini wajib diisi.');
    if (newPassword.length < 8) errors.push('Password baru minimal 8 karakter.');
    if (newPassword !== confirmPassword) errors.push('Konfirmasi password tidak cocok.');

    if (errors.length) {
      return res.render('profile/index', {
        title: 'Profil & Pengaturan',
        active: 'profile',
        errors,
        success: null,
        activeTab: 'password',
      });
    }

    // Verifikasi password lama
    const userWithHash = await usersService.findForLogin(req.user.username);
    const valid = await bcrypt.compare(currentPassword, userWithHash.password_hash);
    if (!valid) {
      return res.render('profile/index', {
        title: 'Profil & Pengaturan',
        active: 'profile',
        errors: ['Password saat ini salah.'],
        success: null,
        activeTab: 'password',
      });
    }

    await usersService.updateProfile(req.user.id, { password: newPassword });

    req.flash('success', 'Password berhasil diubah!');
    res.redirect('/profile');
  })
);

/**
 * POST /profile/upload-avatar
 * Upload/ubah foto profil (maks 2MB)
 * Multer dijalankan DULU agar req.body tersedia untuk CSRF check.
 */
router.post(
  '/upload-avatar',
  (req, res, next) => {
    // Langkah 1: parse multipart — multer isi req.body & req.file
    upload.single('avatar')(req, res, (err) => {
      if (err) {
        let msg = 'Gagal mengupload foto.';
        if (err.code === 'LIMIT_FILE_SIZE') {
          msg = 'Ukuran foto maksimal 2 MB. Kompres foto Anda terlebih dahulu.';
        } else if (err.message) {
          msg = err.message;
        }
        return res.render('profile/index', {
          title: 'Profil & Pengaturan',
          active: 'profile',
          errors: [msg],
          success: null,
          activeTab: 'avatar',
        });
      }
      next();
    });
  },
  verifyCsrfManual, // Langkah 2: validasi CSRF setelah body terisi
  asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.render('profile/index', {
        title: 'Profil & Pengaturan',
        active: 'profile',
        errors: ['Pilih file foto terlebih dahulu.'],
        success: null,
        activeTab: 'avatar',
      });
    }

    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    // Hapus avatar lama jika ada (bukan default)
    if (req.user.avatar_url && req.user.avatar_url.startsWith('/uploads/avatars/')) {
      const oldPath = path.join(__dirname, '..', '..', 'public', req.user.avatar_url);
      fs.unlink(oldPath, () => {}); // silent delete
    }

    await usersService.updateProfile(req.user.id, { avatar_url: avatarUrl });

    req.flash('success', 'Foto profil berhasil diperbarui!');
    res.redirect('/profile');
  })
);

/**
 * POST /profile/remove-avatar
 * Hapus foto profil (kembali ke avatar inisial)
 */
router.post(
  '/remove-avatar',
  asyncHandler(async (req, res) => {
    if (req.user.avatar_url && req.user.avatar_url.startsWith('/uploads/avatars/')) {
      const oldPath = path.join(__dirname, '..', '..', 'public', req.user.avatar_url);
      fs.unlink(oldPath, () => {});
    }
    await usersService.updateProfile(req.user.id, { avatar_url: null });
    req.flash('success', 'Foto profil berhasil dihapus.');
    res.redirect('/profile');
  })
);

module.exports = router;
