const crypto = require('crypto');

// Pesan flash (sukses/error) satu kali tampil
function flash(req, res, next) {
  res.locals.flash = req.session.flash || null;
  if (req.session.flash) req.session.flash = null;
  req.flash = (type, message) => {
    req.session.flash = { type, message };
  };
  next();
}

// Perlindungan CSRF sederhana berbasis token di session
function csrf(req, res, next) {
  if (!req.session.csrf) req.session.csrf = crypto.randomBytes(24).toString('hex');
  res.locals.csrfToken = req.session.csrf;

  if (req.method === 'POST') {
    // Lewati validasi di sini untuk multipart/form-data —
    // body belum di-parse (multer belum jalan), token dibaca kosong.
    // Route yang bersangkutan wajib melakukan verifikasi manual setelah multer.
    const contentType = req.headers['content-type'] || '';
    if (contentType.startsWith('multipart/form-data')) {
      return next();
    }

    const sent = Buffer.from(String(req.body._csrf || ''));
    const expected = Buffer.from(req.session.csrf);
    const valid = sent.length === expected.length && crypto.timingSafeEqual(sent, expected);
    if (!valid) {
      const err = new Error('Sesi formulir kedaluwarsa. Muat ulang halaman lalu coba lagi.');
      err.status = 403;
      return next(err);
    }
  }
  next();
}

module.exports = { flash, csrf };
