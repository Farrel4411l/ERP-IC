const ROLES = ['superadmin', 'admin', 'acara', 'publidok', 'perkap', 'humas', 'bendahara'];
const USERNAME_RE = /^[a-z0-9_.]{3,30}$/;

const clean = (value) => (typeof value === 'string' ? value.trim() : '');
const toArray = (val) => (Array.isArray(val) ? val : val !== undefined && val !== null ? [val] : []);

function isValidDateString(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return false;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

// Mengembalikan { values, errors }
function validateUser(body, { isNew }) {
  const values = {
    name: clean(body.name),
    username: clean(body.username).toLowerCase(),
    role: clean(body.role),
    jabatan: clean(body.jabatan),
    password: typeof body.password === 'string' ? body.password : '',
  };
  const errors = [];

  if (values.name.length < 2 || values.name.length > 100) {
    errors.push('Nama harus 2–100 karakter.');
  }
  if (!USERNAME_RE.test(values.username)) {
    errors.push('Username 3–30 karakter: huruf kecil, angka, titik, atau garis bawah.');
  }
  if (!ROLES.includes(values.role)) {
    errors.push('Role harus superadmin, admin, acara, publidok, perkap, humas, atau bendahara.');
  }
  if (values.jabatan.length > 100) {
    errors.push('Jabatan maksimal 100 karakter.');
  }
  if (isNew && values.password.length < 8) {
    errors.push('Password minimal 8 karakter.');
  }
  if (!isNew && values.password && values.password.length < 8) {
    errors.push('Password baru minimal 8 karakter (kosongkan jika tidak diganti).');
  }

  return { values, errors };
}

function validateSchedule(body) {
  const values = {
    title: clean(body.title),
    event_date: clean(body.event_date),
    event_time: clean(body.event_time),
    end_time: clean(body.end_time),
    location: clean(body.location),
    description: clean(body.description),
  };
  const errors = [];

  if (values.title.length < 3 || values.title.length > 150) {
    errors.push('Nama acara harus 3–150 karakter.');
  }
  if (!isValidDateString(values.event_date)) {
    errors.push('Tanggal acara tidak valid.');
  }
  const startValid = /^([01]\d|2[0-3]):[0-5]\d$/.test(values.event_time);
  if (!values.event_time) {
    errors.push('Jam mulai acara wajib diisi.');
  } else if (!startValid) {
    errors.push('Jam mulai acara tidak valid.');
  }
  const endValid = !values.end_time || /^([01]\d|2[0-3]):[0-5]\d$/.test(values.end_time);
  if (!endValid) {
    errors.push('Jam selesai acara tidak valid.');
  } else if (startValid && values.end_time && values.end_time <= values.event_time) {
    errors.push('Jam selesai harus lebih lambat dari jam mulai.');
  }
  if (values.location.length > 150) errors.push('Lokasi maksimal 150 karakter.');
  if (values.description.length > 1000) errors.push('Deskripsi maksimal 1000 karakter.');

  return { values, errors };
}

function validateDesignPoll(body) {
  const rawTexts = body.option_texts !== undefined ? body.option_texts : body['option_texts[]'];
  const rawLinks = body.option_links !== undefined ? body.option_links : body['option_links[]'];

  const texts =
    rawTexts !== undefined
      ? toArray(rawTexts)
      : Array.isArray(body.options)
        ? body.options.map((o) => (typeof o === 'object' ? o.text : o))
        : [];

  const links =
    rawLinks !== undefined
      ? toArray(rawLinks)
      : Array.isArray(body.options)
        ? body.options.map((o) => (typeof o === 'object' ? o.link : ''))
        : [];

  const options = [];
  const maxLen = Math.max(texts.length, links.length);
  for (let i = 0; i < maxLen; i++) {
    const text = clean(texts[i]);
    const link = clean(links[i]);
    if (text || link) {
      options.push({
        id: String(options.length + 1),
        text: text || `Desain ${options.length + 1}`,
        link: link || '',
      });
    }
  }

  const values = {
    title: clean(body.title),
    canva_link: clean(body.canva_link) || (options[0] ? options[0].link : 'https://www.canva.com'),
    description: clean(body.description),
    options,
  };
  const errors = [];

  if (values.title.length < 3 || values.title.length > 150) {
    errors.push('Judul polling harus 3–150 karakter.');
  }
  if (values.description.length > 500) {
    errors.push('Deskripsi maksimal 500 karakter.');
  }
  if (values.options.length < 2) {
    errors.push('Polling perbandingan memerlukan minimal 2 pilihan opsi desain.');
  } else {
    values.options.forEach((opt, idx) => {
      if (!opt.text) {
        errors.push(`Nama opsi ${idx + 1} wajib diisi.`);
      }
      if (!opt.link) {
        errors.push(`Link Canva untuk opsi ${idx + 1} ("${opt.text || 'Opsi ' + (idx + 1)}") wajib diisi.`);
      } else if (!/^https?:\/\//i.test(opt.link)) {
        errors.push(`Link Canva untuk opsi ${idx + 1} harus diawali https://.`);
      }
    });
  }

  if (!values.canva_link && options.length > 0) {
    values.canva_link = options[0].link;
  }

  return { values, errors };
}

module.exports = { ROLES, validateUser, validateSchedule, validateDesignPoll };
