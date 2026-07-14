const express = require('express');
const path = require('path');
const methodOverride = require('method-override');
const db = require('./database');

const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

function findPatientByText(text) {
  if (!text) return null;
  text = text.trim();
  let patient = db.prepare('SELECT * FROM patients WHERE nik = ?').get(text);
  if (!patient) {
    patient = db.prepare('SELECT * FROM patients WHERE name LIKE ? LIMIT 1').get(`%${text}%`);
  }
  return patient;
}

function findOrCreatePatient(text) {
  if (!text) return null;
  let patient = findPatientByText(text);
  if (patient) return patient;

  const isNIK = /^\d{10,16}$/.test(text.trim());
  if (isNIK) {
    db.prepare('INSERT INTO patients (nik, name) VALUES (?, ?)').run(text.trim(), text.trim());
  } else {
    db.prepare('INSERT INTO patients (name) VALUES (?)').run(text.trim());
  }
  return findPatientByText(text);
}

// ─── API ────────────────────────────────────────────────────
app.get('/api/patients', (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return res.json([]);
  const patients = db.prepare(`
    SELECT id, nik, name FROM patients
    WHERE nik LIKE ? OR name LIKE ?
    ORDER BY name ASC LIMIT 10
  `).all(`%${q}%`, `%${q}%`);
  res.json(patients);
});

app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  next();
});

// ─── DASHBOARD ─────────────────────────────────────────────
app.get('/', (req, res) => {
  const today = new Date().toISOString().split('T')[0];

  const appointments = db.prepare(`
    SELECT a.*, p.name AS patient_name, p.nik, d.name AS doctor_name, d.specialization
    FROM appointments a
    JOIN patients p ON a.patient_id = p.id
    JOIN doctors d ON a.doctor_id = d.id
    WHERE a.appointment_date = ?
    ORDER BY a.appointment_time ASC
  `).all(today);

  const stats = db.prepare(`
    SELECT
      COUNT(*) AS total,
      COALESCE(SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END), 0) AS pending,
      COALESCE(SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END), 0) AS completed,
      COALESCE(SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END), 0) AS cancelled
    FROM appointments WHERE appointment_date = ?
  `).get(today);

  res.render('index', { appointments, stats, today, title: 'Dashboard' });
});

// ─── PATIENTS ──────────────────────────────────────────────

app.get('/patients', (req, res) => {
  const patients = db.prepare('SELECT * FROM patients ORDER BY created_at DESC').all();
  res.render('patients/index', { patients, title: 'Daftar Pasien' });
});

app.get('/patients/create', (req, res) => {
  res.render('patients/create', { title: 'Daftar Pasien Baru', patient: {}, errors: [] });
});

app.post('/patients', (req, res) => {
  const { nik, name, gender, birth_date, phone, address } = req.body;
  const errors = [];

  if (!nik || !name) {
    errors.push('NIK dan Nama harus diisi');
  }

  if (errors.length > 0) {
    return res.render('patients/create', {
      title: 'Daftar Pasien Baru',
      patient: req.body,
      errors
    });
  }

  try {
    db.prepare(`
      INSERT INTO patients (nik, name, gender, birth_date, phone, address)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(nik, name, gender, birth_date || null, phone || null, address || null);

    res.redirect('/');
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      errors.push('NIK sudah terdaftar');
    } else {
      errors.push('Terjadi kesalahan: ' + err.message);
    }
    res.render('patients/create', {
      title: 'Daftar Pasien Baru',
      patient: req.body,
      errors
    });
  }
});

app.get('/patients/:id', (req, res) => {
  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id);

  if (!patient) return res.redirect('/');

  const appointments = db.prepare(`
    SELECT a.*, d.name AS doctor_name, d.specialization
    FROM appointments a
    JOIN doctors d ON a.doctor_id = d.id
    WHERE a.patient_id = ?
    ORDER BY a.appointment_date DESC, a.appointment_time DESC
  `).all(req.params.id);

  res.render('patients/detail', { patient, appointments, title: 'Detail Pasien' });
});

// ─── APPOINTMENTS ──────────────────────────────────────────

app.get('/appointments/create', (req, res) => {
  const doctors = db.prepare('SELECT * FROM doctors ORDER BY name ASC').all();
  res.render('appointments/create', {
    title: 'Buat Janji Temu',
    doctors,
    appointment: {},
    errors: []
  });
});

app.post('/appointments', (req, res) => {
  const { patient_text, doctor_id, appointment_date, appointment_time, complaint } = req.body;
  const errors = [];

  const patient = findOrCreatePatient(patient_text);
  if (!patient) {
    errors.push('Nama/NIK pasien harus diisi');
  }

  if (!doctor_id || !appointment_date) {
    errors.push('Dokter dan Tanggal harus diisi');
  }

  if (errors.length > 0) {
    const doctors = db.prepare('SELECT * FROM doctors ORDER BY name ASC').all();
    return res.render('appointments/create', {
      title: 'Buat Janji Temu',
      doctors,
      appointment: req.body,
      errors
    });
  }

  db.prepare(`
    INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, complaint)
    VALUES (?, ?, ?, ?, ?)
  `).run(patient.id, doctor_id, appointment_date, appointment_time || null, complaint || null);

  res.redirect('/');
});

app.get('/appointments/:id/edit', (req, res) => {
  const appointment = db.prepare(`
    SELECT a.*, p.name AS patient_name
    FROM appointments a
    JOIN patients p ON a.patient_id = p.id
    WHERE a.id = ?
  `).get(req.params.id);

  if (!appointment) return res.redirect('/');

  const doctors = db.prepare('SELECT * FROM doctors ORDER BY name ASC').all();

  res.render('appointments/edit', {
    title: 'Edit Janji Temu',
    appointment: { ...appointment, patient_text: appointment.patient_name },
    doctors,
    errors: []
  });
});

app.put('/appointments/:id', (req, res) => {
  const { patient_text, doctor_id, appointment_date, appointment_time, complaint, status } = req.body;
  const errors = [];

  const patient = findOrCreatePatient(patient_text);
  if (!patient) {
    errors.push('Nama/NIK pasien harus diisi');
  }

  if (!doctor_id || !appointment_date) {
    errors.push('Dokter dan Tanggal harus diisi');
  }

  if (errors.length > 0) {
    const appointment = db.prepare(`
      SELECT a.*, p.name AS patient_name
      FROM appointments a JOIN patients p ON a.patient_id = p.id WHERE a.id = ?
    `).get(req.params.id);
    const doctors = db.prepare('SELECT * FROM doctors ORDER BY name ASC').all();
    return res.render('appointments/edit', {
      title: 'Edit Janji Temu',
      appointment: { ...appointment, ...req.body },
      doctors,
      errors
    });
  }

  db.prepare(`
    UPDATE appointments
    SET patient_id = ?, doctor_id = ?, appointment_date = ?, appointment_time = ?,
        complaint = ?, status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(patient.id, doctor_id, appointment_date, appointment_time || null,
         complaint || null, status || 'pending', req.params.id);

  res.redirect('/');
});

app.delete('/appointments/:id', (req, res) => {
  db.prepare('DELETE FROM appointments WHERE id = ?').run(req.params.id);
  res.redirect('/');
});

app.patch('/appointments/:id/status', (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE appointments SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run(status, req.params.id);
  res.redirect('/');
});

// ─── 404 ───────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).render('index', {
    appointments: [],
    stats: { total: 0, pending: 0, completed: 0, cancelled: 0 },
    today: new Date().toISOString().split('T')[0],
    title: '404 - Halaman Tidak Ditemukan'
  });
});

app.listen(PORT, () => {
  console.log(`Aplikasi berjalan di http://localhost:${PORT}`);
});
