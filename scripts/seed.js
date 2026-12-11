// Membuat / memperbarui 2 akun awal: superadmin & admin.
// Jalankan: npm run seed
const bcrypt = require('bcryptjs');
const env = require('../src/config/env');
const supabase = require('../src/config/supabase');

const accounts = [
  {
    name: 'Super Admin',
    username: process.env.SEED_SUPERADMIN_USERNAME || 'superadmin',
    password: process.env.SEED_SUPERADMIN_PASSWORD || 'Superadmin123!',
    role: 'superadmin',
  },
  {
    name: 'Admin',
    username: process.env.SEED_ADMIN_USERNAME || 'admin',
    password: process.env.SEED_ADMIN_PASSWORD || 'Admin123!',
    role: 'admin',
  },
];

(async () => {
  const rows = accounts.map(({ password, ...account }) => ({
    ...account,
    username: account.username.toLowerCase(),
    password_hash: bcrypt.hashSync(password, 10),
  }));

  const { error } = await supabase.from('users').upsert(rows, { onConflict: 'username' });
  if (error) {
    console.error('Seed gagal:', error.message);
    console.error('Pastikan supabase/schema.sql sudah dijalankan.');
    process.exit(1);
  }

  console.log(`Seed ${env.appName} berhasil:`);
  rows.forEach((row) => console.log(` - ${row.role.padEnd(10)} -> ${row.username}`));
  console.log('Segera ganti password default sebelum dipakai di production.');
})();
