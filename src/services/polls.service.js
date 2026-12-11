const supabase = require('../config/supabase');

const TABLE = 'design_polls';
const VOTES_TABLE = 'design_poll_votes';

function cleanDescriptionText(rawDesc = '') {
  return rawDesc
    .replace(/\n?<!--POLL_DATA-->[\s\S]*$/, '')
    .replace(/\n?<!--POLL_OPTIONS-->[\s\S]*$/, '')
    .trim();
}

function extractPollData(row) {
  let options = [];
  let votesMap = {};
  const rawDesc = row.description || '';
  const cleanDesc = cleanDescriptionText(rawDesc);

  // 1. Cek dari kolom options jika ada
  if (Array.isArray(row.options) && row.options.length > 0) {
    options = row.options;
  }

  // 2. Parse dari description metadata jika ada
  if (rawDesc.includes('<!--POLL_DATA-->')) {
    const parts = rawDesc.split('<!--POLL_DATA-->');
    try {
      const parsed = JSON.parse(parts[1]);
      if (Array.isArray(parsed.options) && (!options || !options.length)) {
        options = parsed.options;
      }
      if (parsed.votes && typeof parsed.votes === 'object') {
        votesMap = parsed.votes;
      }
    } catch (_) {}
  } else if (rawDesc.includes('<!--POLL_OPTIONS-->')) {
    const parts = rawDesc.split('<!--POLL_OPTIONS-->');
    try {
      const parsed = JSON.parse(parts[1]);
      if (Array.isArray(parsed) && (!options || !options.length)) {
        options = parsed;
      }
    } catch (_) {}
  }

  // Standarisasi options agar selalu punya id, text, link
  if (!options || !options.length) {
    options = [
      { id: '1', text: 'Opsi Desain 1', link: row.canva_link || '' },
      { id: '2', text: 'Opsi Desain 2', link: row.canva_link || '' },
    ];
  } else {
    options = options.map((opt, idx) => ({
      id: String(opt.id || idx + 1),
      text: opt.text || `Desain ${idx + 1}`,
      link: opt.link || row.canva_link || '',
    }));
  }

  return { options, description: cleanDesc, votesMap };
}

function encodePollData(description, options, votesMap = {}) {
  const cleanDesc = cleanDescriptionText(description);
  return cleanDesc + '\n<!--POLL_DATA-->' + JSON.stringify({ options, votes: votesMap });
}

async function list(currentUserId) {
  try {
    let polls = null;

    // Coba select dengan kolom options jika ada
    const { data: withOptions, error: optErr } = await supabase
      .from(TABLE)
      .select('id, title, canva_link, description, options, created_by, created_at, updated_at, creator:users(name, role, jabatan)')
      .order('created_at', { ascending: false });

    if (!optErr && withOptions) {
      polls = withOptions;
    } else {
      const { data: withoutOptions, error: noOptErr } = await supabase
        .from(TABLE)
        .select('id, title, canva_link, description, created_by, created_at, updated_at, creator:users(name, role, jabatan)')
        .order('created_at', { ascending: false });

      if (noOptErr) {
        console.warn('pollsService.list warning:', noOptErr.message);
        return [];
      }
      polls = withoutOptions;
    }

    if (!polls || !polls.length) return [];

    return polls.map((p) => {
      const { options, description, votesMap } = extractPollData(p);
      const totalVotes = Object.keys(votesMap).length;

      const userVotedOptionId = currentUserId && votesMap[currentUserId] ? String(votesMap[currentUserId]) : null;

      const optionsWithStats = options.map((opt) => {
        const optVotes = Object.values(votesMap).filter((v) => String(v) === String(opt.id)).length;
        const pct = totalVotes > 0 ? Math.round((optVotes / totalVotes) * 100) : 0;
        return {
          ...opt,
          voteCount: optVotes,
          percentage: pct,
          isSelected: userVotedOptionId === String(opt.id),
        };
      });

      return {
        ...p,
        description,
        options: optionsWithStats,
        totalVotes,
        userHasVoted: Boolean(userVotedOptionId),
        userVotedOptionId,
        votesMap,
      };
    });
  } catch (err) {
    console.error('pollsService.list error:', err);
    return [];
  }
}

async function getById(id) {
  let data = null;
  const { data: d1, error: e1 } = await supabase
    .from(TABLE)
    .select('id, title, canva_link, description, options, created_by, created_at, updated_at')
    .eq('id', id)
    .maybeSingle();

  if (!e1 && d1) {
    data = d1;
  } else {
    const { data: d2, error: e2 } = await supabase
      .from(TABLE)
      .select('id, title, canva_link, description, created_by, created_at, updated_at')
      .eq('id', id)
      .maybeSingle();
    if (e2) throw e2;
    data = d2;
  }

  if (!data) return null;
  const { options, description, votesMap } = extractPollData(data);
  return { ...data, options, description, votesMap };
}

async function create({ title, canva_link, description, options, created_by }) {
  const optionsPayload = Array.isArray(options) ? options : [];
  const primaryLink = canva_link || (optionsPayload[0] ? optionsPayload[0].link : '');
  const descWithData = encodePollData(description, optionsPayload, {});

  const payload = {
    title,
    canva_link: primaryLink,
    description: descWithData,
    options: optionsPayload,
    created_by,
  };

  const { error } = await supabase.from(TABLE).insert(payload);
  if (error) {
    if (error.code === '42703' || String(error.message).includes('options')) {
      delete payload.options;
      const { error: fbErr } = await supabase.from(TABLE).insert(payload);
      if (fbErr) throw fbErr;
    } else {
      throw error;
    }
  }
}

async function update(id, { title, canva_link, description, options }) {
  const existing = await getById(id);
  const existingVotes = existing ? existing.votesMap || {} : {};

  const optionsPayload = Array.isArray(options) ? options : [];
  const validOptionIds = new Set(optionsPayload.map((opt) => String(opt.id)));
  const prunedVotes = {};
  const removedUserIds = [];
  for (const [uid, optId] of Object.entries(existingVotes)) {
    if (validOptionIds.has(String(optId))) {
      prunedVotes[uid] = String(optId);
    } else {
      removedUserIds.push(uid);
    }
  }

  const primaryLink = canva_link || (optionsPayload[0] ? optionsPayload[0].link : '');
  const descWithData = encodePollData(description, optionsPayload, prunedVotes);

  const payload = {
    title,
    canva_link: primaryLink,
    description: descWithData,
    options: optionsPayload,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from(TABLE).update(payload).eq('id', id);
  if (error) {
    if (error.code === '42703' || String(error.message).includes('options')) {
      delete payload.options;
      const { error: fbErr } = await supabase.from(TABLE).update(payload).eq('id', id);
      if (fbErr) throw fbErr;
    } else {
      throw error;
    }
  }

  if (removedUserIds.length > 0) {
    try {
      await supabase.from(VOTES_TABLE).delete().eq('poll_id', id).in('user_id', removedUserIds);
    } catch (_) {}
  }
}

async function remove(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw error;
}

async function toggleVote(pollId, userId, optionId = '1') {
  const poll = await getById(pollId);
  if (!poll) throw new Error('Polling tidak ditemukan.');

  const votesMap = { ...(poll.votesMap || {}) };
  const targetOptionId = String(optionId);
  const currentChoice = votesMap[userId];

  let isVoted = false;
  if (currentChoice === targetOptionId) {
    // Unvote bila mengklik opsi yang sedang aktif
    delete votesMap[userId];
    isVoted = false;
  } else {
    // Pindahkan suara ke opsi yang baru dipilih (pilih salah satu)
    votesMap[userId] = targetOptionId;
    isVoted = true;
  }

  const newDesc = encodePollData(poll.description, poll.options, votesMap);
  const updatePayload = {
    description: newDesc,
    updated_at: new Date().toISOString(),
  };

  await supabase.from(TABLE).update(updatePayload).eq('id', pollId);

  // Sync juga ke design_poll_votes secara atomik
  try {
    if (isVoted) {
      await supabase
        .from(VOTES_TABLE)
        .upsert(
          { poll_id: pollId, user_id: userId, option_id: targetOptionId },
          { onConflict: 'poll_id,user_id' }
        );
    } else {
      await supabase.from(VOTES_TABLE).delete().eq('poll_id', pollId).eq('user_id', userId);
    }
  } catch (_) {}

  return { voted: isVoted, optionId: isVoted ? targetOptionId : null };
}

async function count() {
  try {
    const { count: total, error } = await supabase
      .from(TABLE)
      .select('id', { count: 'exact', head: true });
    if (error) return 0;
    return total || 0;
  } catch (_) {
    return 0;
  }
}

module.exports = { list, getById, create, update, remove, toggleVote, count };
