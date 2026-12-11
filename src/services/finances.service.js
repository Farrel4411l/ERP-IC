const fs = require('fs');
const path = require('path');
const env = require('../config/env');
const supabase = require('../config/supabase');

const DATA_FILE = path.join(__dirname, '../../data/kas_payments.json');
const INITIAL_DATA_FILE = path.join(__dirname, '../../data/initial_kas_data.json');

const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const MONTHS = [
  'November',
  'Desember',
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
];

const MONTHLY_AMOUNT = 20000;
const CURRENT_PERIOD = '2026/2027';

function getCurrentMonthName() {
  const iso = new Date().toLocaleDateString('en-CA', { timeZone: env.timezone });
  const monthIdx = Number(iso.split('-')[1]) - 1;
  return INDONESIAN_MONTHS[monthIdx] || MONTHS[0];
}

function getPeriodRecords(localData, period) {
  if (localData.recordsByPeriod && localData.recordsByPeriod[period]) {
    return localData.recordsByPeriod[period];
  }
  return period === CURRENT_PERIOD ? (localData.records || {}) : {};
}

const ORDERED_USERNAMES = [
  'chelsea',
  'cynthia',
  'ivandi',
  'sandra',
  'immanuel',
  'hansen',
  'chiqueta',
  'syathir',
  'ventanalius',
  'nathanael',
  'neva',
  'alviant',
  'justin',
  'davina',
  'tanisha',
  'fievela',
  'nazhwa',
  'tengku',
  'rafa',
  'grace',
  'marchenko',
  'melvin',
  'farrel',
  'handra',
  'benedict',
  'aldo',
  'yulia',
  'darrien',
  'natashia',
  'dylan',
];

function loadLocalData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      if (fs.existsSync(INITIAL_DATA_FILE)) {
        const raw = fs.readFileSync(INITIAL_DATA_FILE, 'utf8');
        fs.writeFileSync(DATA_FILE, raw, 'utf8');
        return JSON.parse(raw);
      }
      const initial = {
        period: CURRENT_PERIOD,
        monthlyAmount: MONTHLY_AMOUNT,
        months: MONTHS,
        records: {},
      };
      fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error loading local kas data:', err.message);
    return {
      period: CURRENT_PERIOD,
      monthlyAmount: MONTHLY_AMOUNT,
      months: MONTHS,
      records: {},
    };
  }
}

function saveLocalData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving local kas data:', err.message);
  }
}

class FinancesService {
  /**
   * Mengambil ikhtisar lengkap tabel kas organisasi
   */
  async getKasOverview(period = CURRENT_PERIOD) {
    // 1. Ambil seluruh users dari Supabase
    const { data: users, error: userErr } = await supabase
      .from('users')
      .select('id, name, username, role, jabatan');

    if (userErr) {
      throw new Error(`Gagal memuat daftar anggota: ${userErr.message}`);
    }

    // 2. Ambil data pembayaran kas dari Supabase jika ada
    let supabasePayments = null;
    try {
      const { data, error } = await supabase
        .from('kas_payments')
        .select('*')
        .eq('period', period);
      if (!error && Array.isArray(data)) {
        supabasePayments = data;
      }
    } catch (_) {}

    const localData = loadLocalData();
    const records = getPeriodRecords(localData, period);

    // Jika di Supabase belum ada data tapi tabelnya sudah ada, lakukan seed otomatis
    if (supabasePayments !== null && supabasePayments.length === 0 && users && users.length > 0) {
      try {
        const seedRows = [];
        for (const u of users) {
          const userMonths = records[u.username] || [];
          MONTHS.forEach((month, idx) => {
            seedRows.push({
              user_id: u.id,
              period,
              month_name: month,
              month_index: idx + 1,
              amount: MONTHLY_AMOUNT,
              is_paid: userMonths.includes(month),
            });
          });
        }
        if (seedRows.length > 0) {
          const { data: inserted } = await supabase
            .from('kas_payments')
            .upsert(seedRows, { onConflict: 'user_id,period,month_name' })
            .select();
          if (inserted && inserted.length > 0) {
            supabasePayments = inserted;
          }
        }
      } catch (e) {
        console.warn('Auto-seed Supabase kas_payments skipped:', e.message);
      }
    }

    // Urutkan users sesuai daftar resmi (ORDERED_USERNAMES), sisanya di bawah
    const userMap = new Map((users || []).map((u) => [u.username, u]));
    const sortedUsers = [];

    for (const uname of ORDERED_USERNAMES) {
      if (userMap.has(uname)) {
        sortedUsers.push(userMap.get(uname));
        userMap.delete(uname);
      }
    }
    for (const remaining of userMap.values()) {
      sortedUsers.push(remaining);
    }

    // 3. Susun data baris tabel
    let grandTotal = 0;
    let lunasCount = 0;
    let currentMonthPaidCount = 0;
    const currentMonthName = getCurrentMonthName();

    const rows = sortedUsers.map((user, idx) => {
      const userPaidMonths = new Set();

      if (supabasePayments && supabasePayments.length > 0) {
        // Ambil dari Supabase records
        const userRows = supabasePayments.filter((p) => p.user_id === user.id);
        for (const p of userRows) {
          if (p.is_paid) userPaidMonths.add(p.month_name);
        }
      } else {
        // Ambil dari local data
        const list = records[user.username] || [];
        list.forEach((m) => userPaidMonths.add(m));
      }

      const monthsStatus = {};
      MONTHS.forEach((month) => {
        const isPaid = userPaidMonths.has(month);
        monthsStatus[month] = { isPaid };
        if (isPaid && month === currentMonthName) {
          currentMonthPaidCount++;
        }
      });

      const paidCount = userPaidMonths.size;
      const totalAmount = paidCount * MONTHLY_AMOUNT;
      grandTotal += totalAmount;

      if (paidCount === MONTHS.length) {
        lunasCount++;
      }

      return {
        no: idx + 1,
        userId: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        jabatan: user.jabatan || 'Anggota',
        months: monthsStatus,
        paidCount,
        totalAmount,
      };
    });

    return {
      period,
      monthlyAmount: MONTHLY_AMOUNT,
      months: MONTHS,
      rows,
      stats: {
        totalMembers: rows.length,
        grandTotal,
        lunasCount,
        currentMonthName,
        currentMonthPaidCount,
        unpaidCurrentMonthCount: rows.length - currentMonthPaidCount,
      },
    };
  }

  /**
   * Toggle status pembayaran bulanan untuk seorang anggota
   */
  async togglePayment({ userId, username, monthName, period = CURRENT_PERIOD, validatedById, isPaid }) {
    if (!MONTHS.includes(monthName)) {
      throw new Error(`Nama bulan tidak valid: ${monthName}`);
    }

    // 1. Update local cache (per-periode & tetap sinkron dengan records default)
    const localData = loadLocalData();
    if (!localData.records) localData.records = {};
    if (!localData.recordsByPeriod) localData.recordsByPeriod = {};
    if (!localData.recordsByPeriod[period]) {
      localData.recordsByPeriod[period] =
        period === CURRENT_PERIOD ? { ...localData.records } : {};
    }

    const periodRecords = localData.recordsByPeriod[period];
    const currentList = new Set(periodRecords[username] || []);
    const targetPaid = isPaid !== undefined ? Boolean(isPaid) : !currentList.has(monthName);

    if (targetPaid) {
      currentList.add(monthName);
    } else {
      currentList.delete(monthName);
    }
    periodRecords[username] = Array.from(currentList);
    if (period === CURRENT_PERIOD) {
      localData.records[username] = periodRecords[username];
    }
    saveLocalData(localData);

    // 2. Update Supabase jika tabel kas_payments ada
    try {
      const monthIndex = MONTHS.indexOf(monthName) + 1;
      await supabase
        .from('kas_payments')
        .upsert(
          {
            user_id: userId,
            period,
            month_name: monthName,
            month_index: monthIndex,
            amount: MONTHLY_AMOUNT,
            is_paid: targetPaid,
            validated_by: validatedById || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,period,month_name' }
        );
    } catch (e) {
      console.warn('Supabase kas_payments sync skipped:', e.message);
    }

    // Hitung ulang total untuk user dan grand total dari sumber data aktif
    let userPaidCount = currentList.size;
    let userTotalAmount = userPaidCount * MONTHLY_AMOUNT;
    let grandTotal = 0;

    try {
      const overview = await this.getKasOverview(period);
      const userRow = overview.rows.find(
        (r) => r.userId === userId || r.username === username
      );
      if (userRow) {
        userPaidCount = userRow.paidCount;
        userTotalAmount = userRow.totalAmount;
      }
      grandTotal = overview.stats.grandTotal;
    } catch (_) {
      for (const uname in periodRecords) {
        grandTotal += (periodRecords[uname] || []).length * MONTHLY_AMOUNT;
      }
    }

    return {
      success: true,
      username,
      monthName,
      isPaid: targetPaid,
      userPaidCount,
      userTotalAmount,
      grandTotal,
    };
  }

  /**
   * Mengambil total kas terkumpul (untuk dashboard)
   */
  async getTotalKas() {
    try {
      const overview = await this.getKasOverview();
      return overview.stats.grandTotal;
    } catch (_) {
      // Fallback kalkulasi langsung dari file local
      const localData = loadLocalData();
      let total = 0;
      for (const uname in localData.records || {}) {
        total += (localData.records[uname] || []).length * MONTHLY_AMOUNT;
      }
      return total;
    }
  }
}

module.exports = new FinancesService();
