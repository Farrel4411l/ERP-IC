const bcrypt = require('bcryptjs');
const supabase = require('../config/supabase');

const TABLE = 'users';
// Jangan pernah mengirim password_hash ke view
const PUBLIC_FIELDS = 'id, name, username, role, jabatan, avatar_url, created_at, updated_at';

async function findForLogin(username) {
  const { data, error } = await supabase
    .from(TABLE)
    .select('id, password_hash')
    .eq('username', username)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function getById(id) {
  const { data, error } = await supabase
    .from(TABLE)
    .select(PUBLIC_FIELDS)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function list({ search } = {}) {
  let query = supabase
    .from(TABLE)
    .select(PUBLIC_FIELDS)
    .order('role', { ascending: false }) // superadmin dulu
    .order('created_at', { ascending: true });

  const q = String(search || '').trim();
  if (q) {
    const safeQ = q.replace(/[,()]/g, '');
    if (safeQ) {
      query = query.or(`name.ilike.%${safeQ}%,username.ilike.%${safeQ}%`);
    }
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

async function count() {
  const { count: total, error } = await supabase
    .from(TABLE)
    .select('id', { count: 'exact', head: true });
  if (error) throw error;
  return total || 0;
}

async function create({ name, username, role, jabatan, password }) {
  const password_hash = await bcrypt.hash(password, 10);
  const { error } = await supabase.from(TABLE).insert({ name, username, role, jabatan: jabatan || null, password_hash });
  if (error) throw error;
}

async function update(id, { name, username, role, jabatan, password, avatar_url }) {
  const payload = { name, username, role, jabatan: jabatan || null, updated_at: new Date().toISOString() };
  if (password) payload.password_hash = await bcrypt.hash(password, 10);
  if (avatar_url !== undefined) payload.avatar_url = avatar_url;

  const { error } = await supabase.from(TABLE).update(payload).eq('id', id);
  if (error) throw error;
}

async function updateProfile(id, { password, avatar_url }) {
  const payload = { updated_at: new Date().toISOString() };
  if (password) payload.password_hash = await bcrypt.hash(password, 10);
  if (avatar_url !== undefined) payload.avatar_url = avatar_url;

  const { error } = await supabase.from(TABLE).update(payload).eq('id', id);
  if (error) throw error;
}

async function remove(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw error;
}

module.exports = { findForLogin, getById, list, count, create, update, updateProfile, remove };
