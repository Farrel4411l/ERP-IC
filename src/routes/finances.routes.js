const express = require('express');
const financesService = require('../services/finances.service');
const { requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { fmtRupiah, fmtRupiahShort } = require('../utils/format');

const router = express.Router();

/**
 * GET /keuangan
 * Khusus superadmin, bendahara, dan admin (admin hanya bisa baca)
 */
router.get(
  '/',
  requireRole('superadmin', 'bendahara', 'admin'),
  asyncHandler(async (req, res) => {
    const period = req.query.period || '2026/2027';
    const overview = await financesService.getKasOverview(period);

    const canEdit = ['superadmin', 'bendahara'].includes(req.user.role);

    res.render('finances/index', {
      title: 'Keuangan - Kas Organisasi',
      active: 'keuangan',
      period: overview.period,
      monthlyAmount: overview.monthlyAmount,
      months: overview.months,
      rows: overview.rows,
      stats: overview.stats,
      canEdit,
      fmtRupiah,
      fmtRupiahShort,
    });
  })
);

/**
 * POST /keuangan/toggle
 * Khusus superadmin dan bendahara untuk memvalidasi pembayaran per bulan
 */
router.post(
  '/toggle',
  requireRole('superadmin', 'bendahara'),
  asyncHandler(async (req, res) => {
    const { userId, username, monthName, period, isPaid } = req.body;

    if (!username || !monthName) {
      if (req.xhr || req.headers.accept?.includes('application/json')) {
        return res.status(400).json({ error: 'Data username dan nama bulan diperlukan.' });
      }
      req.flash('error', 'Data tidak lengkap.');
      return res.redirect('/keuangan');
    }

    const result = await financesService.togglePayment({
      userId,
      username,
      monthName,
      period: period || '2026/2027',
      validatedById: req.user.id,
      isPaid: isPaid !== undefined ? isPaid === 'true' || isPaid === true : undefined,
    });

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json({
        success: true,
        username: result.username,
        monthName: result.monthName,
        isPaid: result.isPaid,
        userPaidCount: result.userPaidCount,
        userTotalAmount: result.userTotalAmount,
        formattedUserTotal: fmtRupiah(result.userTotalAmount),
        grandTotal: result.grandTotal,
        formattedGrandTotal: fmtRupiah(result.grandTotal),
      });
    }

    req.flash(
      'success',
      `Status kas @${result.username} bulan ${result.monthName} berhasil diubah jadi ${
        result.isPaid ? 'Lunas (Valid)' : 'Belum Bayar'
      }.`
    );
    res.redirect('/keuangan');
  })
);

module.exports = router;
