require('dotenv').config();

const required = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SESSION_SECRET'];
const missing = required.filter((key) => !process.env[key]);

if (missing.length) {
  console.error(`\n[ENV] Variabel belum diisi: ${missing.join(', ')}`);
  console.error('[ENV] Salin .env.example menjadi .env lalu isi nilainya.\n');
  process.exit(1);
}

module.exports = {
  port: Number(process.env.PORT) || 3000,
  isProd: process.env.NODE_ENV === 'production',
  timezone: process.env.APP_TIMEZONE || 'Asia/Jakarta',
  sessionSecret: process.env.SESSION_SECRET,
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  appName: process.env.APP_NAME || 'IC-ERP',
};
