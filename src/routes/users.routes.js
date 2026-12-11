const express = require('express');
const usersService = require('../services/users.service');
const asyncHandler = require('../utils/asyncHandler');
const { requireRole } = require('../middleware/auth');
const { validateUser } = require('../utils/validators');

const router = express.Router();
const UNIQUE_VIOLATION = '23505';

const renderForm = (res, { status = 200, isEdit, formUser, errors = [] }) =>
  res.status(status).render('users/form', {
    title: isEdit ? 'Edit pengguna' : 'Tambah pengguna',
    active: 'users',
    isEdit,
    formUser,
    errors,
  });

// ---- Read: hanya superadmin dan admin (acara tidak boleh lihat users) ----
router.get(
  '/',
  requireRole('superadmin', 'admin'),
  asyncHandler(async (req, res) => {
    const search = String(req.query.q || '').trim().slice(0, 100);
    const users = await usersService.list({ search });
    res.render('users/index', { title: 'Pengguna', active: 'users', users, search });
  })
);

// ---- Create / Update / Delete: hanya superadmin ----
router.use(requireRole('superadmin'));

router.get('/new', (req, res) => {
  renderForm(res, { isEdit: false, formUser: { name: '', username: '', role: 'admin', jabatan: '' } });
});

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { values, errors } = validateUser(req.body, { isNew: true });
    if (errors.length) {
      return renderForm(res, { status: 422, isEdit: false, formUser: values, errors });
    }

    try {
      await usersService.create(values);
    } catch (err) {
      if (err.code !== UNIQUE_VIOLATION) throw err;
      return renderForm(res, {
        status: 422,
        isEdit: false,
        formUser: values,
        errors: ['Username sudah dipakai pengguna lain.'],
      });
    }

    req.flash('success', `Pengguna "${values.name}" berhasil ditambahkan.`);
    res.redirect('/users');
  })
);

router.get(
  '/:id/edit',
  asyncHandler(async (req, res, next) => {
    const formUser = await usersService.getById(req.params.id);
    if (!formUser) return next();
    renderForm(res, { isEdit: true, formUser });
  })
);

router.post(
  '/:id/update',
  asyncHandler(async (req, res, next) => {
    const target = await usersService.getById(req.params.id);
    if (!target) return next();

    const { values, errors } = validateUser(req.body, { isNew: false });
    const formUser = { ...values, id: target.id };

    // Superadmin tidak boleh menurunkan role akunnya sendiri (cegah sistem tanpa superadmin)
    if (target.id === req.user.id && values.role !== target.role) {
      errors.push('Anda tidak dapat mengubah role akun sendiri.');
    }
    if (errors.length) {
      return renderForm(res, { status: 422, isEdit: true, formUser, errors });
    }

    try {
      await usersService.update(target.id, values);
    } catch (err) {
      if (err.code !== UNIQUE_VIOLATION) throw err;
      return renderForm(res, {
        status: 422,
        isEdit: true,
        formUser,
        errors: ['Username sudah dipakai pengguna lain.'],
      });
    }

    req.flash('success', `Data "${values.name}" berhasil diperbarui.`);
    res.redirect('/users');
  })
);

router.post(
  '/:id/delete',
  asyncHandler(async (req, res, next) => {
    const target = await usersService.getById(req.params.id);
    if (!target) return next();

    if (target.id === req.user.id) {
      req.flash('error', 'Anda tidak dapat menghapus akun yang sedang dipakai.');
      return res.redirect('/users');
    }

    await usersService.remove(target.id);
    req.flash('success', `Pengguna "${target.name}" berhasil dihapus.`);
    res.redirect('/users');
  })
);

module.exports = router;
