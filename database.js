const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'hospital.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nik VARCHAR(16) UNIQUE,
    name TEXT NOT NULL,
    gender TEXT,
    birth_date DATE,
    phone TEXT,
    address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS doctors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    specialization TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER NOT NULL,
    doctor_id INTEGER NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME,
    status TEXT DEFAULT 'pending',
    complaint TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id)
  );
`);

// Migrasi: jika NIK masih NOT NULL dari skema lama, buat ulang tabel
const cols = db.prepare("PRAGMA table_info('patients')").all();
const nikCol = cols.find(c => c.name === 'nik');
if (nikCol && nikCol.notnull === 1) {
  db.exec(`
    CREATE TABLE patients_migrate (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nik VARCHAR(16) UNIQUE,
      name TEXT NOT NULL,
      gender TEXT,
      birth_date DATE,
      phone TEXT,
      address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    INSERT INTO patients_migrate SELECT * FROM patients;
    DROP TABLE patients;
    ALTER TABLE patients_migrate RENAME TO patients;
  `);
  console.log('Migrasi tabel patients: NIK dibuat nullable');
}

const seedDoctors = db.prepare('SELECT COUNT(*) as count FROM doctors').get();
if (seedDoctors.count === 0) {
  const insertDoctor = db.prepare('INSERT INTO doctors (name, specialization) VALUES (?, ?)');
  insertDoctor.run('Dr. Andi Pratama', 'Umum');
  insertDoctor.run('Dr. Sari Dewi', 'Spesialis Mata');
  insertDoctor.run('Dr. Budi Hartono', 'Spesialis Jantung');
  insertDoctor.run('Dr. Maya Anggraini', 'Spesialis Anak');
  insertDoctor.run('Dr. Rudi Hermawan', 'Spesialis Saraf');
  console.log('Seed data dokter berhasil ditambahkan');
}

module.exports = db;
