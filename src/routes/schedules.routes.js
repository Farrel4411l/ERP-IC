const express = require('express');
const schedulesService = require('../services/schedules.service');
const asyncHandler = require('../utils/asyncHandler');
const { requireRole } = require('../middleware/auth');
const { validateSchedule } = require('../utils/validators');
const { todayISO } = require('../utils/format');

// CRUD jadwal acara: bisa diakses superadmin dan admin
const router = express.Router();

const renderForm = (res, { status = 200, isEdit, schedule, errors = [] }) =>
  res.status(status).render('schedules/form', {
    title: isEdit ? 'Edit jadwal acara' : 'Tambah jadwal acara',
    active: 'schedules',
    isEdit,
    schedule,
    errors,
  });

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const search = String(req.query.q || '').trim().slice(0, 100);
    const schedules = await schedulesService.list({ search });
    res.render('schedules/index', { title: 'Jadwal acara', active: 'schedules', schedules, search });
  })
);

// ---- Create / Update / Delete: superadmin, admin, acara ----
router.use(requireRole('superadmin', 'admin', 'acara'));

router.get('/new', (req, res) => {
  renderForm(res, {
    isEdit: false,
    schedule: { title: '', event_date: todayISO(), event_time: '', end_time: '', location: '', description: '' },
  });
});

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { values, errors } = validateSchedule(req.body);
    if (errors.length) return renderForm(res, { status: 422, isEdit: false, schedule: values, errors });

    await schedulesService.create(values, req.user.id);
    req.flash('success', `Jadwal "${values.title}" berhasil ditambahkan.`);
    res.redirect('/schedules');
  })
);

router.get(
  '/:id/edit',
  asyncHandler(async (req, res, next) => {
    const schedule = await schedulesService.getById(req.params.id);
    if (!schedule) return next();
    renderForm(res, { isEdit: true, schedule });
  })
);

router.post(
  '/:id/update',
  asyncHandler(async (req, res, next) => {
    const existing = await schedulesService.getById(req.params.id);
    if (!existing) return next();

    const { values, errors } = validateSchedule(req.body);
    if (errors.length) {
      return renderForm(res, { status: 422, isEdit: true, schedule: { ...values, id: existing.id }, errors });
    }

    await schedulesService.update(existing.id, values);
    req.flash('success', `Jadwal "${values.title}" berhasil diperbarui.`);
    res.redirect('/schedules');
  })
);

router.post(
  '/:id/delete',
  asyncHandler(async (req, res, next) => {
    const existing = await schedulesService.getById(req.params.id);
    if (!existing) return next();

    await schedulesService.remove(existing.id);
    req.flash('success', `Jadwal "${existing.title}" berhasil dihapus.`);
    res.redirect('/schedules');
  })
);

module.exports = router;
