/**
 * Seed anggota Divisi Acara ke database Supabase.
 * Jalankan: node scripts/seed-divisi-acara.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const supabase = require('../src/config/supabase');

const DIVISI_ACARA = [
  { name: 'Hansen',                       username: 'hansen',       jabatan: 'Kadiv Acara',   role: 'acara' },
  { name: 'Chiqueta Maulika',             username: 'chiqueta',     jabatan: 'Anggota Acara', role: 'acara' },
  { name: 'Syathir Wildan Setiadi',       username: 'syathir',      jabatan: 'Anggota Acara', role: 'acara' },
  { name: 'Ventanalius Chruzerio Imanuel', username: 'ventanalius', jabatan: 'Anggota Acara', role: 'acara' },
  { name: 'Nathanael Octavius Trijaya',   username: 'nathanael',    jabatan: 'Anggota Acara', role: 'acara' },
  { name: 'Neva Cynthia Ayu',             username: 'neva',         jabatan: 'Anggota Acara', role: 'acara' },
  { name: 'Alviant Sadad Al Farizi',      username: 'alviant',      jabatan: 'Anggota Acara', role: 'acara' },
];

const DEFAULT_PASSWORD = 'password123';

async function seed() {
  console.log(`Memasukkan ${DIVISI_ACARA.length} anggota Divisi Acara...\n`);
  const hash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  for (const u of DIVISI_ACARA) {
    // Cek apakah username sudah ada
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('username', u.username)
      .maybeSingle();

    if (existing) {
      const { error: updErr } = await supabase
        .from('users')
        .update({
          name: u.name,
          role: u.role,
          jabatan: u.jabatan,
        })
        .eq('id', existing.id);

      if (updErr) {
        console.error(`  ✗ Update ${u.name} gagal: ${updErr.message}`);
      } else {
        console.log(`  ✓ Update ${u.name} (@${u.username}) — ${u.jabatan} — ${u.role}`);
      }
    } else {
      const { error: insErr } = await supabase
        .from('users')
        .insert({
          name: u.name,
          username: u.username,
          role: u.role,
          jabatan: u.jabatan,
          password_hash: hash,
        });

      if (insErr) {
        console.error(`  ✗ Insert ${u.name} gagal: ${insErr.message}`);
      } else {
        console.log(`  ✓ Insert ${u.name} (@${u.username}) — ${u.jabatan} — ${u.role}`);
      }
    }
  }

  console.log('\nSelesai seeding Divisi Acara!');
}

seed().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
