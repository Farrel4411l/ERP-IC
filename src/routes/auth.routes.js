const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const usersService = require('../services/users.service');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

// Hash palsu agar waktu respons tetap sama walau username tidak ditemukan
const DUMMY_HASH = bcrypt.hashSync('tidak-dipakai', 10);

router.get('/login', (req, res) => {
  if (req.session.userId) return res.redirect('/dashboard');
  res.render('login', { title: 'Masuk', username: '' });
});

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const username = String(req.body.username || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const fail = () =>
      res.status(401).render('login', {
        title: 'Masuk',
        username,
        error: 'Username atau password salah.',
      });

    if (!username || !password) return fail();

    const user = await usersService.findForLogin(username);
    const valid = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
    if (!user || !valid) return fail();

    // Session baru setelah login (token CSRF ikut diganti)
    req.session = { userId: user.id, csrf: crypto.randomBytes(24).toString('hex') };
    res.redirect('/dashboard');
  })
);

router.post('/logout', (req, res) => {
  req.session = null;
  res.redirect('/login');
});

module.exports = router;
