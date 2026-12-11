const { createClient } = require('@supabase/supabase-js');
const env = require('./env');

// Client ini hanya dipakai di server (service_role). Jangan kirim ke browser.
const supabase = createClient(env.supabaseUrl, env.supabaseKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

module.exports = supabase;
