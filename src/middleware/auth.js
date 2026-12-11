const usersService = require('../services/users.service');
const asyncHandler = require('../utils/asyncHandler');

// Wajib login. User dimuat ulang dari database di setiap request,
// jadi perubahan role / penghapusan akun langsung berlaku.
const requireAuth = asyncHandler(async (req, res, next) => {
  const userId = req.session.userId;
  if (!userId) return res.redirect('/login');

  const user = await usersService.getById(userId);
  if (!user) {
    req.session = null;
    return res.redirect('/login');
  }

  req.user = user;
  res.locals.currentUser = user;
  res.locals.isSuperadmin = user.role === 'superadmin';
  res.locals.canViewUsers = user.role === 'superadmin' || user.role === 'admin';
  res.locals.canManageSchedules = ['superadmin', 'admin', 'acara'].includes(user.role);
  res.locals.canManagePolls = user.role === 'superadmin' || user.role === 'publidok';
  res.locals.canViewFinances = ['superadmin', 'bendahara', 'admin'].includes(user.role);
  res.locals.canManageFinances = ['superadmin', 'bendahara'].includes(user.role);
  next();
});

// Batasi akses berdasarkan role
const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (roles.includes(req.user.role)) return next();
    const err = new Error('Anda tidak memiliki akses ke halaman ini.');
    err.status = 403;
    next(err);
  };

module.exports = { requireAuth, requireRole };
