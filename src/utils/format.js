const env = require('../config/env');

const DATE_PARTS = { day: 'numeric', month: 'long', year: 'numeric' };

// 'YYYY-MM-DD' -> objek Date UTC tengah malam (hindari pergeseran zona waktu lintas server)
const parseDateOnly = (value) => new Date(`${value}T00:00:00Z`);

const todayISO = () => new Date().toLocaleDateString('en-CA', { timeZone: env.timezone });

const fmtDate = (value) =>
  value
    ? parseDateOnly(value).toLocaleDateString('id-ID', { timeZone: 'UTC', weekday: 'long', ...DATE_PARTS })
    : '-';

const fmtDateShort = (value) =>
  value ? parseDateOnly(value).toLocaleDateString('id-ID', { timeZone: 'UTC', ...DATE_PARTS }) : '-';

const dayOf = (value) => parseDateOnly(value).getUTCDate();
const monthOf = (value) =>
  parseDateOnly(value)
    .toLocaleDateString('id-ID', { timeZone: 'UTC', month: 'short' })
    .replace('.', '');

const fmtTime = (value) => (value ? String(value).slice(0, 5) : '');

// Format rentang jam: "08:00 – 10:00" atau "08:00 – Selesai"
const fmtTimeRange = (startTime, endTime) => {
  if (!startTime) return '';
  const start = fmtTime(startTime);
  const end = endTime ? fmtTime(endTime) : 'Selesai';
  return `${start} – ${end}`;
};

const fmtDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString('id-ID', {
        timeZone: env.timezone,
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '-';

// Status acara berdasarkan tanggal
const eventStatus = (value) => {
  const today = todayISO();
  if (value === today) return { key: 'today', label: 'Hari ini' };
  return value > today
    ? { key: 'upcoming', label: 'Akan datang' }
    : { key: 'done', label: 'Selesai' };
};

const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

const roleLabel = (role) => {
  if (role === 'superadmin') return 'Superadmin';
  if (role === 'admin') return 'Admin';
  if (role === 'acara') return 'Acara';
  if (role === 'publidok') return 'Publidok';
  if (role === 'perkap') return 'Perkap';
  if (role === 'humas') return 'Humas';
  if (role === 'bendahara') return 'Bendahara';
  return role || '-';
};

const fmtRupiah = (number = 0) => `Rp${Number(number).toLocaleString('id-ID')}`;

const fmtRupiahShort = (number = 0) => {
  const num = Number(number);
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 1000000) {
    const val = (abs / 1000000).toFixed(2).replace(/\.00$/, '').replace('.', ',');
    return `${sign}Rp ${val}jt`;
  }
  if (abs >= 1000) {
    const val = (abs / 1000).toFixed(0);
    return `${sign}Rp ${val}rb`;
  }
  return `${sign}Rp ${abs}`;
};

module.exports = {
  todayISO,
  fmtDate,
  fmtDateShort,
  dayOf,
  monthOf,
  fmtTime,
  fmtTimeRange,
  fmtDateTime,
  eventStatus,
  initials,
  roleLabel,
  fmtRupiah,
  fmtRupiahShort,
};
