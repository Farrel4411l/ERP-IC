/**
 * Seed seluruh anggota organisasi Informatics Community (30 Users sesuai Daftar Kas Resmi)
 * Jalankan: node scripts/seed-all-users.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const supabase = require('../src/config/supabase');

const ALL_USERS = [
  // 1. Pengurus Inti
  { name: 'Chelsea Widjaya',                 username: 'chelsea',     jabatan: 'Ketua Umum',                   role: 'superadmin' },
  { name: 'Cynthia Venika',                  username: 'cynthia',     jabatan: 'Wakil Ketua',                  role: 'superadmin' },
  { name: 'Ivandi Astin Kaya',               username: 'ivandi',      jabatan: 'Sekretaris 1',                 role: 'admin' },
  { name: 'Sandra Indah Ramlie',             username: 'sandra',      jabatan: 'Sekretaris 2',                 role: 'admin' },
  { name: 'Immanuel Valentino Rossi',        username: 'immanuel',    jabatan: 'Bendahara',                    role: 'bendahara' },

  // 2. Divisi Acara
  { name: 'Hansen',                          username: 'hansen',      jabatan: 'Kadiv Acara',                  role: 'acara' },
  { name: 'Chiqueta Maulika',                username: 'chiqueta',    jabatan: 'Acara',                        role: 'acara' },
  { name: 'Syathir Wildan Setiadi',          username: 'syathir',     jabatan: 'Acara',                        role: 'acara' },
  { name: 'Ventanalius Chruzerio Imanuel',    username: 'ventanalius', jabatan: 'Acara',                        role: 'acara' },
  { name: 'Nathanael Octavius Trijaya',      username: 'nathanael',   jabatan: 'Acara',                        role: 'acara' },
  { name: 'Neva Cynthia Ayu',                username: 'neva',        jabatan: 'Acara',                        role: 'acara' },
  { name: 'Alviant Sadad Al Farizi',         username: 'alviant',     jabatan: 'Acara',                        role: 'acara' },

  // 3. Divisi Publidok
  { name: 'Justine Chandranata',             username: 'justin',      jabatan: 'Kadiv Publidok',               role: 'publidok' },
  { name: 'Davina Hanifa Andika Ramadhani',  username: 'davina',      jabatan: 'Publidok',                     role: 'publidok' },
  { name: 'Tanisha Raj Kaur',                username: 'tanisha',     jabatan: 'Publidok',                     role: 'publidok' },
  { name: 'Fivela Adrienne Priana',          username: 'fievela',     jabatan: 'Publidok',                     role: 'publidok' },
  { name: 'Nazhwa Putri Ardilan',            username: 'nazhwa',      jabatan: 'Publidok',                     role: 'publidok' },
  { name: 'Tengku Gwendita Zahra Sinar',     username: 'tengku',      jabatan: 'Publidok',                     role: 'publidok' },

  // 4. Divisi Humas
  { name: 'Rafa Halim Permana',              username: 'rafa',        jabatan: 'Kadiv Humas',                  role: 'humas' },
  { name: 'Grace Emanuela',                  username: 'grace',       jabatan: 'Humas',                        role: 'humas' },
  { name: 'Marchenko Vincent',               username: 'marchenko',   jabatan: 'Humas',                        role: 'humas' },

  // 5. Divisi Keilmuan
  { name: 'Melvin Ivander Mourello',         username: 'melvin',      jabatan: 'Kadiv Keilmuan',               role: 'superadmin' },
  { name: 'Muhammad Farrel Haidar',          username: 'farrel',      jabatan: 'Keilmuan',                     role: 'admin' },
  { name: 'Handra Titus Antares Rumapea',    username: 'handra',      jabatan: 'Keilmuan',                     role: 'admin' },
  { name: 'Benedict Edbert Kameswara',       username: 'benedict',    jabatan: 'Keilmuan',                     role: 'admin' },

  // 6. Divisi Perlengkapan & Dana (Perkap)
  { name: 'Aldo Phiong',                     username: 'aldo',        jabatan: 'Kadiv Perlengkapan & Dana',    role: 'perkap' },
  { name: 'Yulia Khairunnisa',               username: 'yulia',       jabatan: 'Perlengkapan & Dana',          role: 'perkap' },
  { name: 'Darrien Chandra Eddy Utama',      username: 'darrien',     jabatan: 'Perlengkapan & Dana',          role: 'perkap' },
  { name: 'Natashia',                        username: 'natashia',    jabatan: 'Perlengkapan & Dana',          role: 'perkap' },
  { name: 'Dylan Denezra Sintano',           username: 'dylan',       jabatan: 'Perlengkapan & Dana',          role: 'perkap' },
];

const DEFAULT_PASSWORD = 'password123';

async function seed() {
  await supabase.from('users').delete().eq('username', 'test_check_role');

  console.log(`Memproses update ${ALL_USERS.length} anggota organisasi...\n`);
  const hash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  let successCount = 0;
  let failCount = 0;

  for (const u of ALL_USERS) {
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('username', u.username)
      .maybeSingle();

    if (existing) {
      const { error: updErr } = await supabase
        .from('users')
        .update({ name: u.name, role: u.role, jabatan: u.jabatan })
        .eq('id', existing.id);

      if (updErr) {
        console.error(`  ✗ Update ${u.name} (@${u.username}) gagal: ${updErr.message}`);
        failCount++;
      } else {
        console.log(`  ✓ Update ${u.name} (@${u.username}) — ${u.jabatan} — [${u.role}]`);
        successCount++;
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
        console.error(`  ✗ Insert ${u.name} (@${u.username}) gagal: ${insErr.message}`);
        failCount++;
      } else {
        console.log(`  ✓ Insert ${u.name} (@${u.username}) — ${u.jabatan} — [${u.role}]`);
        successCount++;
      }
    }
  }

  console.log(`\nSelesai: ${successCount} berhasil, ${failCount} gagal.`);
}

seed().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
