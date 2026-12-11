/**
 * Seed seluruh user organisasi ke database Supabase.
 * Jalankan: node scripts/seed-users.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const supabase = require('../src/config/supabase');

const USERS = [
  // Pengurus Inti & Keilmuan
  { name: 'Chelsea',                       username: 'chelsea',     jabatan: 'Ketua Umum',        role: 'superadmin' },
  { name: 'Cynthia',                       username: 'cynthia',     jabatan: 'Wakil Ketua',       role: 'superadmin' },
  { name: 'Ivandi',                        username: 'ivandi',      jabatan: 'Sekretaris 1',      role: 'admin' },
  { name: 'Sandra',                        username: 'sandra',      jabatan: 'Sekretaris 2',      role: 'admin' },
  { name: 'Melvin',                        username: 'melvin',      jabatan: 'Kadiv Keilmuan',    role: 'superadmin' },
  { name: 'Handra',                        username: 'handra',      jabatan: 'Anggota Keilmuan',  role: 'admin' },
  { name: 'Benedict Edbert',               username: 'benedict',    jabatan: 'Anggota Keilmuan',  role: 'admin' },

  // Divisi Acara
  { name: 'Hansen',                        username: 'hansen',      jabatan: 'Kadiv Acara',       role: 'acara' },
  { name: 'Chiqueta Maulika',              username: 'chiqueta',    jabatan: 'Anggota Acara',     role: 'acara' },
  { name: 'Syathir Wildan Setiadi',        username: 'syathir',     jabatan: 'Anggota Acara',     role: 'acara' },
  { name: 'Ventanalius Chruzerio Imanuel',  username: 'ventanalius', jabatan: 'Anggota Acara',     role: 'acara' },
  { name: 'Nathanael Octavius Trijaya',    username: 'nathanael',   jabatan: 'Anggota Acara',     role: 'acara' },
  { name: 'Neva Cynthia Ayu',              username: 'neva',        jabatan: 'Anggota Acara',     role: 'acara' },
  { name: 'Alviant Sadad Al Farizi',       username: 'alviant',     jabatan: 'Anggota Acara',     role: 'acara' },
];

const DEFAULT_PASSWORD = 'password123';

async function seed() {
  console.log(`Memastikan ${USERS.length} user terdaftar (password: ${DEFAULT_PASSWORD})...\n`);
  const hash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  for (const u of USERS) {
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('username', u.username)
      .maybeSingle();

    if (existing) {
      await supabase
        .from('users')
        .update({ name: u.name, role: u.role, jabatan: u.jabatan })
        .eq('id', existing.id);
      console.log(`  ✓ Update ${u.name} (@${u.username}) — ${u.jabatan} — ${u.role}`);
    } else {
      await supabase
        .from('users')
        .insert({ name: u.name, username: u.username, role: u.role, jabatan: u.jabatan, password_hash: hash });
      console.log(`  ✓ Insert ${u.name} (@${u.username}) — ${u.jabatan} — ${u.role}`);
    }
  }

  console.log('\nSelesai!');
}

seed().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
