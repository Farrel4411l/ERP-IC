const express = require('express');
const pollsService = require('../services/polls.service');
const asyncHandler = require('../utils/asyncHandler');
const { requireRole } = require('../middleware/auth');
const { validateDesignPoll } = require('../utils/validators');

const router = express.Router();

const renderForm = (res, { status = 200, isEdit, formPoll, errors = [] }) =>
  res.status(status).render('polls/form', {
    title: isEdit ? 'Edit Design Polling' : 'Tambah Design Polling',
    active: 'polls',
    isEdit,
    formPoll,
    errors,
  });

// ---- Read: semua role bisa melihat daftar polling ----
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const polls = await pollsService.list(req.user ? req.user.id : null);
    res.render('polls/index', { title: 'Design Polling', active: 'polls', polls });
  })
);

// ---- Vote: semua role yang login bisa memberikan suara (pilih salah satu opsi) ----
router.post(
  '/:id/vote',
  asyncHandler(async (req, res) => {
    const optionId = req.body.option_id || '1';
    const returnTo = String(req.body.return_to || '/polls');

    try {
      const result = await pollsService.toggleVote(req.params.id, req.user.id, optionId);
      req.flash(
        'success',
        result.voted ? 'Pilihan suara Anda berhasil dicatat!' : 'Pilihan suara Anda dibatalkan.'
      );
    } catch (err) {
      req.flash('error', 'Gagal memproses suara: ' + err.message);
    }

    res.redirect(returnTo === '/dashboard' ? '/dashboard' : '/polls');
  })
);

// ---- Create / Update / Delete: hanya superadmin & publidok ----
router.use(requireRole('superadmin', 'publidok'));

router.get('/new', (req, res) => {
  renderForm(res, {
    isEdit: false,
    formPoll: {
      title: '',
      canva_link: '',
      description: '',
      options: [
        { id: '1', text: '', link: '' },
        { id: '2', text: '', link: '' },
      ],
    },
  });
});

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { values, errors } = validateDesignPoll(req.body);
    if (errors.length) {
      return renderForm(res, { status: 422, isEdit: false, formPoll: values, errors });
    }

    try {
      await pollsService.create({ ...values, created_by: req.user.id });
      req.flash('success', `Polling perbandingan "${values.title}" berhasil dibagikan ke semua anggota.`);
      res.redirect('/polls');
    } catch (err) {
      return renderForm(res, {
        status: 500,
        isEdit: false,
        formPoll: values,
        errors: ['Gagal menyimpan polling: ' + err.message],
      });
    }
  })
);

router.get(
  '/:id/edit',
  asyncHandler(async (req, res, next) => {
    const formPoll = await pollsService.getById(req.params.id);
    if (!formPoll) return next();
    renderForm(res, { isEdit: true, formPoll });
  })
);

router.post(
  '/:id/update',
  asyncHandler(async (req, res, next) => {
    const target = await pollsService.getById(req.params.id);
    if (!target) return next();

    const { values, errors } = validateDesignPoll(req.body);
    if (errors.length) {
      const formPoll = { ...values, id: target.id };
      return renderForm(res, { status: 422, isEdit: true, formPoll, errors });
    }

    await pollsService.update(target.id, values);
    req.flash('success', `Polling perbandingan "${values.title}" berhasil diperbarui.`);
    res.redirect('/polls');
  })
);

router.post(
  '/:id/delete',
  asyncHandler(async (req, res, next) => {
    const target = await pollsService.getById(req.params.id);
    if (!target) return next();

    await pollsService.remove(target.id);
    req.flash('success', `Polling perbandingan "${target.title}" berhasil dihapus.`);
    res.redirect('/polls');
  })
);

module.exports = router;
