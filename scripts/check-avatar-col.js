// Script: Tambah kolom avatar_url ke tabel users via Supabase REST Admin
// Karena tidak bisa jalankan SQL migration secara langsung via JS,
// script ini mencoba menambahkan kolom dengan cara upsert dummy (akan error jika belum ada)
// => Wajib jalankan migration_add_avatar.sql di Supabase SQL Editor terlebih dahulu

require('dotenv').config();
const supabase = require('../src/config/supabase');

(async () => {
  const { data, error } = await supabase.from('users').select('id, avatar_url').limit(1);
  if (error && error.code === '42703') {
    console.log('❌ Kolom avatar_url belum ada di tabel users.');
    console.log('');
    console.log('Jalankan SQL berikut di Supabase Dashboard → SQL Editor:');
    console.log('');
    console.log('ALTER TABLE public.users ADD COLUMN IF NOT EXISTS avatar_url TEXT DEFAULT NULL;');
    console.log('');
    console.log('Lalu jalankan ulang: node scripts/check-avatar-col.js');
    process.exit(1);
  } else if (error) {
    console.error('Error:', error);
    process.exit(1);
  } else {
    console.log('✅ Kolom avatar_url sudah ada di tabel users. Siap digunakan!');
  }
})();
