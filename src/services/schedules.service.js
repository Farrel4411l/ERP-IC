const supabase = require('../config/supabase');

const TABLE = 'event_schedules';
const FIELDS =
  'id, title, event_date, event_time, end_time, location, description, created_at, updated_at, creator:users(name)';

async function list({ search } = {}) {
  let query = supabase
    .from(TABLE)
    .select(FIELDS)
    .order('event_date', { ascending: true })
    .order('event_time', { ascending: true, nullsFirst: true });

  if (search) query = query.ilike('title', `%${search}%`);

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

async function getById(id) {
  const { data, error } = await supabase.from(TABLE).select(FIELDS).eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

async function upcoming(fromDate, limit = 5) {
  const { data, error } = await supabase
    .from(TABLE)
    .select('id, title, event_date, event_time, end_time, location')
    .gte('event_date', fromDate)
    .order('event_date', { ascending: true })
    .order('event_time', { ascending: true, nullsFirst: true })
    .limit(limit);
  if (error) throw error;
  return data;
}

async function countAll() {
  const { count, error } = await supabase
    .from(TABLE)
    .select('id', { count: 'exact', head: true });
  if (error) throw error;
  return count || 0;
}

async function countUpcoming(fromDate) {
  const { count, error } = await supabase
    .from(TABLE)
    .select('id', { count: 'exact', head: true })
    .gte('event_date', fromDate);
  if (error) throw error;
  return count || 0;
}

// Payload dari form: string kosong -> null agar rapi di database
const toRow = (v) => ({
  title: v.title,
  event_date: v.event_date,
  event_time: v.event_time || null,
  end_time: v.end_time || null,
  location: v.location || null,
  description: v.description || null,
});

async function create(values, userId) {
  const { error } = await supabase.from(TABLE).insert({ ...toRow(values), created_by: userId });
  if (error) throw error;
}

async function update(id, values) {
  const { error } = await supabase
    .from(TABLE)
    .update({ ...toRow(values), updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

async function remove(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw error;
}

module.exports = { list, getById, upcoming, countAll, countUpcoming, create, update, remove };
