const path = require('path');
const express = require('express');
const cookieSession = require('cookie-session');
const env = require('./config/env');
const format = require('./utils/format');
const { flash, csrf } = require('./middleware/session');
const { requireAuth } = require('./middleware/auth');

const authRoutes = require('./routes/auth.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const usersRoutes = require('./routes/users.routes');
const schedulesRoutes = require('./routes/schedules.routes');
const pollsRoutes = require('./routes/polls.routes');
const financesRoutes = require('./routes/finances.routes');
const profileRoutes = require('./routes/profile.routes');

const app = express();

app.disable('x-powered-by');
if (env.isProd) app.set('trust proxy', 1); // di belakang proxy (Vercel, Render, Nginx, dll.)

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(
  cookieSession({
    name: 'jadwal.sid',
    keys: [env.sessionSecret],
    maxAge: 8 * 60 * 60 * 1000, // 8 jam
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
  })
);

// Header keamanan dasar
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'same-origin',
  });
  next();
});

// Variabel global untuk semua view
app.use((req, res, next) => {
  res.locals.appName = env.appName;
  res.locals.currentUser = null;
  res.locals.isSuperadmin = false;
  res.locals.active = '';
  res.locals.f = format;
  next();
});

app.use(flash);
app.use(csrf);

// ---- Routes ----
app.get('/', (req, res) => res.redirect(req.session.userId ? '/dashboard' : '/login'));
app.use(authRoutes);
app.use('/dashboard', requireAuth, dashboardRoutes);
app.use('/users', requireAuth, usersRoutes);
app.use('/schedules', requireAuth, schedulesRoutes);
app.use('/polls', requireAuth, pollsRoutes);
app.use('/keuangan', requireAuth, financesRoutes);
app.use('/profile', requireAuth, profileRoutes);

// ---- 404 ----
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Halaman tidak ditemukan',
    status: 404,
    message: 'Halaman yang Anda cari tidak ada atau sudah dipindahkan.',
  });
});

// ---- Error handler ----
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);

  res.status(status).render('error', {
    title: 'Terjadi kesalahan',
    status,
    message: status >= 500 ? 'Terjadi kesalahan pada server. Silakan coba lagi.' : err.message,
  });
});

app.listen(env.port, () => {
  console.log(`${env.appName} berjalan di http://localhost:${env.port}`);
});
