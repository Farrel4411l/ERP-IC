const express = require('express');
const usersService = require('../services/users.service');
const schedulesService = require('../services/schedules.service');
const pollsService = require('../services/polls.service');
const financesService = require('../services/finances.service');
const asyncHandler = require('../utils/asyncHandler');
const { todayISO, fmtRupiah, fmtRupiahShort } = require('../utils/format');

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const today = todayISO();
    const [totalUsers, totalEvents, upcomingCount, upcoming, polls, kasOverview] = await Promise.all([
      usersService.count(),
      schedulesService.countAll(),
      schedulesService.countUpcoming(today),
      schedulesService.upcoming(today, 5),
      pollsService.list(req.user ? req.user.id : null),
      financesService.getKasOverview(),
    ]);

    // Cek status pembayaran kas pengguna yang login
    const currentMonth = kasOverview.stats?.currentMonthName || 'November';
    const userRow = (kasOverview.rows || []).find(
      (r) => r.userId === req.user?.id || r.username === req.user?.username
    );

    const isPaid = userRow ? Boolean(userRow.months[currentMonth]?.isPaid) : false;
    const monthlyAmount = kasOverview.monthlyAmount || 20000;
    const kasDueAmount = isPaid ? 0 : monthlyAmount;
    const kasDueFormatted = isPaid ? 'Rp 0' : fmtRupiahShort(monthlyAmount);

    res.render('dashboard', {
      title: 'Dashboard',
      active: 'dashboard',
      stats: {
        totalUsers,
        totalEvents,
        upcomingCount,
        kasDueAmount,
        kasDueFormatted,
        isKasPaid: isPaid,
        currentMonth,
      },
      upcoming,
      latestPoll: polls && polls.length ? polls[0] : null,
    });
  })
);

module.exports = router;
