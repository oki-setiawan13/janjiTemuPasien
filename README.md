# 🏥 Klinik Sehat — Aplikasi Manajemen Pendaftaran Pasien & Janji Temu

**Klinik Sehat** adalah aplikasi web fullstack untuk mengelola pendaftaran pasien dan janji temu di fasilitas kesehatan. Aplikasi ini mendukung operasi **CRUD** (Create, Read, Update, Delete) secara lengkap, dilengkapi dengan fitur **autocomplete pasien** dan **auto-create** (pasien baru otomatis terdaftar saat membuat janji temu).

---

## 📋 Daftar Isi

1. [Fitur Lengkap](#-fitur-lengkap)
2. [Tampilan & Alur Aplikasi](#-tampilan--alur-aplikasi)
3. [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
4. [Struktur Project](#-struktur-project)
5. [Penjelasan Folder & File Penting](#-penjelasan-folder--file-penting)
6. [Database Schema & Migrasi](#-database-schema--migrasi)
7. [Entity Relationship Diagram (ERD)](#-entity-relationship-diagram-erd)
8. [API Endpoints](#-api-endpoints)
9. [Alur CRUD Lengkap](#-alur-crud-lengkap)
10. [Cara Instalasi & Menjalankan](#-cara-instalasi--menjalankan)
11. [Menjalankan di Background Server](#-menjalankan-di-background-server)
12. [Troubleshooting](#-troubleshooting)

---

## ✨ Fitur Lengkap

### 📝 CREATE (Tambah Data)

#### 1. Registrasi Pasien Baru — `GET /patients/create`
Formulir untuk mendaftarkan pasien baru dengan field:

| Field | Tipe | Required | Validasi |
|---|---|---|---|
| NIK | `text` (max 16) | ✅ | Harus unik — jika duplikat akan muncul error "NIK sudah terdaftar" |
| Nama Lengkap | `text` | ✅ | — |
| Jenis Kelamin | `select` | ❌ | Laki-laki / Perempuan |
| Tanggal Lahir | `date` | ❌ | — |
| No. Telepon | `text` | ❌ | — |
| Alamat | `textarea` | ❌ | — |

#### 2. Pembuatan Janji Temu Baru — `GET /appointments/create`
Formulir untuk membuat janji temu:

| Field | Tipe | Required | Keterangan |
|---|---|---|---|
| Pasien | `text` (autocomplete) | ✅ | Ketik NIK atau Nama — muncul dropdown rekomendasi. Jika tidak ditemukan, pasien auto-create saat submit |
| Dokter | `select` | ✅ | Pilih dari 5 dokter yang tersedia |
| Tanggal Janji | `date` | ✅ | — |
| Jam | `time` | ❌ | — |
| Keluhan | `textarea` | ❌ | Deskripsi keluhan pasien |

### 📖 READ (Tampilkan Data)

#### 1. Dashboard Hari Ini — `GET /`
Menampilkan:
- **Kartu Statistik**: Total janji temu hari ini, jumlah Pending, Selesai, dan Batal
- **Tabel Janji Temu**: Daftar semua janji temu hari ini lengkap dengan Jam, Pasien, NIK, Dokter, Spesialisasi, Keluhan, Status, dan tombol Aksi
- Jika tidak ada janji temu: menampilkan **empty state** dengan tombol untuk membuat janji temu baru

#### 2. Daftar Semua Pasien — `GET /patients`
Menampilkan tabel seluruh pasien yang terdaftar dengan kolom NIK, Nama, Jenis Kelamin, No. Telepon, Tanggal Daftar, dan tombol **Detail**.

#### 3. Detail & Riwayat Pasien — `GET /patients/:id`
Menampilkan:
- **Kartu Informasi Pasien**: NIK, Nama, Jenis Kelamin, Tanggal Lahir, No. Telepon, Alamat, Tanggal Terdaftar
- **Riwayat Janji Temu**: Tabel seluruh janji temu pasien (termasuk yang sudah lewat) diurutkan dari yang terbaru

### ✏️ UPDATE (Ubah Data)

#### 1. Reschedule / Edit Janji Temu — `GET /appointments/:id/edit` → `PUT`
Mengubah jadwal janji temu:
- Ganti pasien (dengan autocomplete)
- Ganti dokter
- Ubah tanggal dan jam
- Edit keluhan
- Ubah status janji temu

#### 2. Ubah Status Janji Temu (Tombol Cepat) — `PATCH /appointments/:id/status`
Dari Dashboard, klik tombol **Selesai** untuk mengubah status dari `pending` menjadi `completed`. Tombol akan otomatis disabled jika status sudah `completed` atau `cancelled`.

#### 3. Ubah Status dari Form Edit
Status yang tersedia:
- **Pending** — Menunggu pemeriksaan
- **Selesai** — Sudah diperiksa dokter
- **Batal** — Janji temu dibatalkan (soft delete)

### ❌ DELETE (Hapus Data)

#### 1. Hapus Permanen — `DELETE /appointments/:id`
Menghapus data janji temu dari database. Sebelum dihapus, muncul konfirmasi `confirm()` dari browser.

#### 2. Soft Delete — (Ubah status menjadi "Batal")
Alternatif untuk membatalkan janji temu tanpa menghapus datanya. Data tetap tersimpan di riwayat pasien dengan status `cancelled`.

### 🎯 Fitur Unggulan

#### Autocomplete Pasien
- Saat mengetik di field **Pasien** pada form janji temu, JavaScript akan memanggil `GET /api/patients?q=...` (dengan debounce 200ms)
- Dropdown menampilkan maksimal 10 pasien yang cocok (berdasarkan NIK atau Nama)
- Klik salah satu saran untuk mengisi field
- Klik di luar dropdown untuk menutupnya

#### Auto-create Pasien
- Jika teks yang diketik tidak ditemukan di database, pasien baru otomatis dibuat saat form di-submit
- Jika input berupa **angka 10-16 digit** → dianggap sebagai NIK → membuat pasien dengan NIK dan nama = input tersebut
- Jika input berupa **teks biasa** → dianggap sebagai nama → membuat pasien dengan nama = input tersebut (NIK dikosongkan)

#### Validasi Duplikat NIK
- NIK memiliki constraint `UNIQUE` di database
- Jika NIK sudah terdaftar, sistem akan menampilkan error "NIK sudah terdaftar"
- Form registrasi akan tetap menampilkan data yang sudah diisi sebelumnya

#### Responsive Design
- Tampilan menyesuaikan dengan lebar layar (desktop, tablet, mobile)
- Grid statistik berubah dari 4 kolom → 2 kolom di tablet
- Form row berubah dari 2 kolom → 1 kolom di mobile
- Tombol aksi di tabel berubah dari horizontal → vertikal di mobile

---

## 🖼️ Tampilan & Alur Aplikasi

```
┌─────────────────────────────────────────────────────────────┐
│                   NAVIGASI                                  │
│  [Dashboard]  [Pasien]  [Janji Temu]                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  DASHBOARD (/)                                              │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐                       │
│  │  2   │ │  1   │ │  1   │ │  0   │                       │
│  │ Total│ │Pending│ │Selesai│ │ Batal│                       │
│  └──────┘ └──────┘ └──────┘ └──────┘                       │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Jam  │ Pasien  │ Dokter  │ Status  │ Aksi            │   │
│  ├──────────────────────────────────────────────────────┤   │
│  │ 09:00│ Budi    │ Dr.Andi │ Pending │ [Edit] [Selesai]│   │
│  └──────────────────────────────────────────────────────┘   │
│                                                             │
│  DAFTAR PASIEN (/patients)                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ NIK  │ Nama  │ JK  │ Telepon  │ Tgl Daftar │ Aksi   │   │
│  ├──────────────────────────────────────────────────────┤   │
│  │ 123..│ Budi  │ L   │ 0812...  │ 2026-07-14  │[Detail]│   │
│  └──────────────────────────────────────────────────────┘   │
│                                                             │
│  DETAIL PASIEN (/patients/1)                                │
│  ┌─────────────────────────────────┐                       │
│  │ NIK: 1234567890123456          │                       │
│  │ Nama: Budi Santoso             │                       │
│  │ Jenis Kelamin: Laki-laki       │                       │
│  │ ...                            │                       │
│  └─────────────────────────────────┘                       │
│  Riwayat Janji Temu: [...]                                 │
│                                                             │
│  JANJI TEMU (/appointments/create)                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Pasien: [_______________] ▼  ← autocomplete          │   │
│  │         ├ Budi Santoso (1234567890123456) ───────────┤   │
│  │         └────────────────────────────────────────────┘   │
│  │ Dokter: [Dr. Andi Pratama ▼]                           │   │
│  │ Tanggal: [____] Jam: [____]                            │   │
│  │ Keluhan: [________________]                            │   │
│  │ [Simpan]                                               │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Teknologi yang Digunakan

| Teknologi | Versi | Fungsi |
|---|---|---|
| **Node.js** | ≥ 18 | Runtime JavaScript server-side |
| **Express.js** | ^4.21.0 | Web framework untuk routing HTTP |
| **better-sqlite3** | ^11.0.0 | Driver SQLite sinkron (cepat, tanpa callback) |
| **EJS** | ^3.1.10 | Template engine — merender HTML dengan data dari server |
| **method-override** | ^3.0.0 | Middleware untuk HTTP method override (PUT, PATCH, DELETE lewat form POST) |
| **CSS3** | — | Styling murni (tanpa framework/library CSS) |
| **Vanilla JavaScript** | ES6+ | Autocomplete fetch API di frontend (tanpa jQuery) |

### Kenapa SQLite?
- **Zero konfigurasi** — tidak perlu install database server terpisah
- **File-based** — database tersimpan dalam satu file (`hospital.db`)
- **Cocok untuk development / skala kecil** — tidak perlu setup MySQL/PostgreSQL

### Kenapa EJS?
- **Server-side rendering** — HTML dihasilkan di server, SEO friendly
- **Sederhana** — syntax mirip HTML + JavaScript
- **Tanpa SPA** — cocok untuk aplikasi CRUD sederhana tanpa framework frontend berat

---

## 📂 Struktur Project

```
pendaftaran_pasien-crud/                    # Root project
│
├── 📄 package.json                         # Konfigurasi NPM & daftar dependensi
├── 📄 server.js                            # Entry point — routing & logic backend
├── 📄 database.js                          # Koneksi SQLite, schema, migrasi, seed data
├── 📄 README.md                            # Dokumentasi project (file ini)
│
├── 📁 views/                               # Template EJS (Frontend)
│   ├── 📄 index.ejs                        # Halaman Dashboard
│   │
│   ├── 📁 patients/                        # Modul Pasien
│   │   ├── 📄 index.ejs                    # Daftar semua pasien
│   │   ├── 📄 create.ejs                   # Form registrasi pasien baru
│   │   └── 📄 detail.ejs                   # Detail & riwayat medis pasien
│   │
│   └── 📁 appointments/                    # Modul Janji Temu
│       ├── 📄 create.ejs                   # Form buat janji temu baru
│       └── 📄 edit.ejs                     # Form edit / reschedule janji temu
│
├── 📁 public/                              # Asset statis (diakses langsung via URL)
│   └── 📄 style.css                        # Stylesheet CSS utama
│
├── 🗄️ hospital.db                          # Database SQLite (auto-generated)
└── 📁 node_modules/                        # Dependensi NPM (auto-generated)
```

---

## 📖 Penjelasan Folder & File Penting

### `server.js` — Backend Utama (269 baris)

File ini adalah inti dari aplikasi. Berisi:

**1. Middleware Setup (baris 1-18)**
```javascript
const express = require('express');
const path = require('path');
const methodOverride = require('method-override');
const db = require('./database');

const app = express();
app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
```

**2. Fungsi Pencarian & Auto-create Pasien (baris 14-36)**
```javascript
function findPatientByText(text) {
  // Cari by NIK dulu (exact match), lalu by name (LIKE match)
}

function findOrCreatePatient(text) {
  // Cari dulu, jika tidak ada:
  //   - Jika input angka 10-16 digit → create dengan NIK = text
  //   - Jika input teks → create dengan name = text
}
```

**3. Routes (baris 38-269)**
- **Dashboard**: `GET /` — query appointments hari ini + stats
- **Pasien**: `GET /patients`, `GET /patients/create`, `POST /patients`, `GET /patients/:id`
- **Janji Temu**: `GET /appointments/create`, `POST /appointments`, `GET /appointments/:id/edit`, `PUT /appointments/:id`, `DELETE /appointments/:id`, `PATCH /appointments/:id/status`
- **API**: `GET /api/patients?q=...` — autocomplete JSON
- **404 Handler**: Menampilkan dashboard kosong dengan status 404

### `database.js` — Database Layer

**Inisialisasi SQLite**
```javascript
const db = new Database(path.join(__dirname, 'hospital.db'));
db.pragma('journal_mode = WAL');   // Mode Write-Ahead Logging untuk performa
db.pragma('foreign_keys = ON');    // Aktifkan foreign key constraint
```

**Schema Tabel**: 3 tabel (`patients`, `doctors`, `appointments`) dengan foreign key

**Migrasi Otomatis**: Mengecek apakah kolom `nik` masih `NOT NULL` (dari versi schema lama). Jika iya, recreate tabel tanpa NOT NULL.

**Seed Data**: 5 dokter ditambahkan otomatis jika tabel `doctors` kosong.

### `views/` — Frontend (EJS Templates)

**`index.ejs` (96 baris)**
- Menampilkan kartu statistik (Total, Pending, Selesai, Batal) dengan warna berbeda
- Tabel janji temu hari ini dengan kolom: Jam, Pasien (link ke detail), NIK, Dokter, Spesialisasi, Keluhan, Status (badge), Aksi
- Tombol aksi: **Edit** (link ke form edit), **Selesai** (PATCH status), **Hapus** (DELETE dengan konfirmasi)
- Jika tidak ada data: empty state dengan tombol "Buat Janji Temu"
- Navigasi aktif otomatis berdasarkan `currentPath`

**`patients/index.ejs` (64 baris)**
- Tabel daftar semua pasien dengan kolom: NIK, Nama, Jenis Kelamin, No. Telepon, Tanggal Daftar
- Tombol **Detail** untuk melihat detail dan riwayat pasien
- Tombol **+ Daftarkan Pasien Baru** di header

**`patients/create.ejs` (77 baris)**
- Form registrasi dengan layout 2 kolom (desktop)
- Field: NIK (required, unique), Nama (required), Jenis Kelamin (select), Tanggal Lahir (date), No. Telepon, Alamat (textarea)
- Menampilkan error alert jika validasi gagal
- Data yang sudah diisi tetap dipertahankan (tidak hilang) saat terjadi error

**`patients/detail.ejs` (78 baris)**
- Kartu informasi pasien: NIK, Nama, JK, Tanggal Lahir, Telepon, Alamat, Tanggal Daftar
- Tabel riwayat janji temu: Tanggal, Jam, Dokter, Spesialisasi, Keluhan, Status

**`appointments/create.ejs` (122 baris)**
- Input **Pasien** dengan autocomplete: `type="text"` + JavaScript fetch ke `/api/patients`
- Dropdown rekomendasi muncul setelah mengetik minimal 1 karakter (debounce 200ms)
- Jika tidak ada hasil: menampilkan indikator "+ Buat pasien baru"
- Pilihan dokter dari database, tanggal, jam, keluhan
- JavaScript murni (ES6+), tanpa library eksternal

**`appointments/edit.ejs` (131 baris)**
- Sama seperti create, ditambah field **Status** (Pending / Selesai / Batal)
- Data pasien sudah terisi (nama pasien dari database)

### `public/style.css`

**Komponen CSS yang didefinisikan:**

| Komponen | Baris | Keterangan |
|---|---|---|
| Reset & Body | 1-18 | CSS reset, font family system-ui |
| Navbar | 21-59 | Background biru (#2563eb), navigasi horizontal |
| Page Header | 62-78 | Judul halaman + tombol aksi |
| Stats Grid | 81-113 | 4 kartu dengan border-left warna berbeda |
| Table | 116-167 | Tabel dengan hover, header uppercase |
| Badges | 170-193 | Status pills: kuning (pending), hijau (completed), merah (cancelled) |
| Buttons | 195-230 | 5 varian tombol: primary, secondary, success, warning, danger |
| Forms | 233-292 | Input styling, focus ring, form actions |
| Alerts | 295-309 | Error alert box |
| Empty State | 312-323 | Pesan tengah untuk data kosong |
| Detail Card | 326-346 | Kartu informasi pasien |
| Autocomplete | 349-393 | Dropdown suggestions, hover efek |
| Responsive | 396-401 | Media query untuk layar ≤ 768px |

---

## 🗄️ Database Schema & Migrasi

### Tabel `patients`

Menyimpan data pasien.

```sql
CREATE TABLE patients (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    nik         VARCHAR(16) UNIQUE,          -- Nomor Induk Kependudukan (nullable untuk auto-create)
    name        TEXT NOT NULL,                -- Nama lengkap pasien
    gender      TEXT,                         -- Laki-laki / Perempuan
    birth_date  DATE,                         -- Tanggal lahir (YYYY-MM-DD)
    phone       TEXT,                         -- Nomor telepon
    address     TEXT,                         -- Alamat lengkap
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,   -- Waktu dibuat
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP    -- Waktu diubah
);
```

### Tabel `doctors`

Menyimpan data dokter (diseed otomatis).

```sql
CREATE TABLE doctors (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    name            TEXT NOT NULL,               -- Nama dokter
    specialization  TEXT,                        -- Spesialisasi (Umum, Mata, Jantung, dll)
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Tabel `appointments`

Menyimpan data janji temu (menghubungkan pasien dan dokter).

```sql
CREATE TABLE appointments (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id        INTEGER NOT NULL,          -- Foreign key ke patients.id
    doctor_id         INTEGER NOT NULL,          -- Foreign key ke doctors.id
    appointment_date  DATE NOT NULL,             -- Tanggal janji temu
    appointment_time  TIME,                      -- Jam janji temu
    status            TEXT DEFAULT 'pending',    -- pending | completed | cancelled
    complaint         TEXT,                      -- Keluhan pasien
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id)  REFERENCES doctors(id)
);
```

### Index

- `patients.nik` — UNIQUE index (otomatis dari constraint UNIQUE)
- `patients.id` — PRIMARY KEY index (otomatis)
- `appointments.patient_id` — Foreign key index
- `appointments.doctor_id` — Foreign key index

### Migrasi Otomatis

```javascript
// Di database.js — jalankan saat server start
// Deteksi jika kolom `nik` masih NOT NULL (dari schema versi lama)
const cols = db.prepare("PRAGMA table_info('patients')").all();
const nikCol = cols.find(c => c.name === 'nik');
if (nikCol && nikCol.notnull === 1) {
  // Recreate tabel tanpa NOT NULL pada nik
  db.exec(`
    CREATE TABLE patients_migrate ( ... nik VARCHAR(16) UNIQUE, ... );
    INSERT INTO patients_migrate SELECT * FROM patients;
    DROP TABLE patients;
    ALTER TABLE patients_migrate RENAME TO patients;
  `);
}
```

### Seed Data Dokter

Saat pertama kali server dijalankan, 5 dokter berikut otomatis ditambahkan ke tabel `doctors`:

| Nama | Spesialisasi |
|---|---|
| Dr. Andi Pratama | Umum |
| Dr. Sari Dewi | Spesialis Mata |
| Dr. Budi Hartono | Spesialis Jantung |
| Dr. Maya Anggraini | Spesialis Anak |
| Dr. Rudi Hermawan | Spesialis Saraf |

---

## 📊 Entity Relationship Diagram (ERD)

```
┌─────────────────────────────────────────────────────────────────┐
│                        ERD KLINIK SEHAT                         │
│                                                                 │
│  ┌──────────────────────┐          ┌──────────────────────────┐ │
│  │       patients       │          │       appointments       │ │
│  ├──────────────────────┤          ├──────────────────────────┤ │
│  │ PK│ id          ░░░░░░░░░░░░░░░░│ FK│ patient_id           │ │
│  │   │ nik              │   1   ░░  │   │                      │ │
│  │   │ name             │      ░░   │   │                      │ │
│  │   │ gender           │      ░░   │   │                      │ │
│  │   │ birth_date       │      ░░   │   │                      │ │
│  │   │ phone            │      ░░   │   │                      │ │
│  │   │ address          │      ░░   │   │                      │ │
│  │   │ created_at       │      ░░   │   │                      │ │
│  │   │ updated_at       │      ░░   │   │                      │ │
│  └──────────────────────┘      ░░   ├──────────────────────────┤ │
│                                 ░░   │ PK│ id                  │ │
│  ┌──────────────────────┐      ░░   │   │ appointment_date     │ │
│  │       doctors        │      ░░   │   │ appointment_time     │ │
│  ├──────────────────────┤      ░░   │   │ status               │ │
│  │ PK│ id          ░░░░░░░░░░░░░░░░│ FK│ doctor_id            │ │
│  │   │ name             │   1   ░░   │   │ complaint            │ │
│  │   │ specialization   │      ░░   │   │ created_at           │ │
│  │   │ created_at       │      ░░   │   │ updated_at           │ │
│  └──────────────────────┘      ░░   └──────────────────────────┘ │
│                                 ░░                               │
│  Legenda:                        ░░                               │
│  PK  = Primary Key              ░░                               │
│  FK  = Foreign Key              ░░                               │
│  ░░░ = Relationship            ░░                               │
│  1   = One side of relation   ░░                               │
│  ∞   = Many side of relation  ∞                                │
└─────────────────────────────────────────────────────────────────┘
```

### Relasi

| Dari | Ke | Tipe | Aturan |
|---|---|---|---|
| `patients.id` | `appointments.patient_id` | One-to-Many | Satu pasien bisa memiliki banyak janji temu |
| `doctors.id` | `appointments.doctor_id` | One-to-Many | Satu dokter bisa memiliki banyak janji temu |
| `appointments.patient_id` | `patients.id` | Many-to-One | Cascade delete: jika pasien dihapus, janji temu ikut terhapus |
| `appointments.doctor_id` | `doctors.id` | Many-to-One | Restrict: dokter tidak bisa dihapus jika masih memiliki janji temu |

---

## 🌐 API Endpoints

### Web Pages (HTML)

| Method | Route | View | Deskripsi |
|---|---|---|---|
| `GET` | `/` | `index.ejs` | Dashboard — statistik & tabel janji temu hari ini |
| `GET` | `/patients` | `patients/index.ejs` | Daftar semua pasien |
| `GET` | `/patients/create` | `patients/create.ejs` | Form registrasi pasien baru |
| `GET` | `/patients/:id` | `patients/detail.ejs` | Detail & riwayat pasien |
| `GET` | `/appointments/create` | `appointments/create.ejs` | Form buat janji temu baru |
| `GET` | `/appointments/:id/edit` | `appointments/edit.ejs` | Form edit / reschedule janji temu |

### API JSON

| Method | Route | Query Param | Response | Deskripsi |
|---|---|---|---|---|
| `GET` | `/api/patients` | `q` (string) | `[{id, nik, name}]` | Mencari pasien untuk autocomplete |

**Contoh Request:**
```
GET /api/patients?q=bud
```

**Contoh Response (200 OK):**
```json
[
  {
    "id": 1,
    "nik": "1234567890123456",
    "name": "Budi Santoso"
  },
  {
    "id": 5,
    "nik": null,
    "name": "Budi Hartono"
  }
]
```

**Contoh Request tanpa hasil:**
```
GET /api/patients?q=zzzz
```

**Contoh Response (200 OK — array kosong):**
```json
[]
```

### Action Endpoints (Form Submission)

| Method | Route | Body Fields | Deskripsi |
|---|---|---|---|
| `POST` | `/patients` | `nik, name, gender, birth_date, phone, address` | Simpan pasien baru |
| `POST` | `/appointments` | `patient_text, doctor_id, appointment_date, appointment_time, complaint` | Buat janji temu baru (auto-create pasien jika belum ada) |
| `PUT` | `/appointments/:id` | `patient_text, doctor_id, appointment_date, appointment_time, complaint, status` | Update janji temu (reschedule + ganti status) |
| `PATCH` | `/appointments/:id/status` | `status` | Ubah status janji temu (quick action dari dashboard) |
| `DELETE` | `/appointments/:id` | — | Hapus janji temu (hard delete) |

> **Catatan:** `PUT`, `PATCH`, dan `DELETE` dilakukan melalui form `POST` dengan query parameter `_method` (ditangani oleh `method-override` middleware).

**Contoh Form Submit (create appointment):**
```html
<form action="/appointments" method="POST">
  <input name="patient_text" value="Budi Santoso">
  <select name="doctor_id"><option value="1">Dr. Andi</option></select>
  <input name="appointment_date" value="2026-07-14">
  <input name="appointment_time" value="09:00">
  <textarea name="complaint">Sakit kepala</textarea>
  <button type="submit">Simpan</button>
</form>
```

**Contoh HTTP Redirect setelah sukses:**
```
302 Found
Location: /
```

---

## 🔄 Alur CRUD Lengkap

### CREATE — Mendaftarkan Pasien Baru

```
User klik "Pasien" → "Daftarkan Pasien Baru"
       │
       ▼
GET /patients/create → render patients/create.ejs
       │
       ▼
   [Form diisi: NIK, Nama, JK, Tgl Lahir, Telepon, Alamat]
       │
       ▼
   [Tombol "Simpan Pasien"]
       │
       ▼
POST /patients (body: nik, name, gender, ...)
       │
       ├── ✅ Valid & NIK unik → INSERT INTO patients → redirect ke /
       │
       └── ❌ NIK duplikat → render form lagi + error "NIK sudah terdaftar"
```

### CREATE — Membuat Janji Temu Baru

```
User klik "Janji Temu"
       │
       ▼
GET /appointments/create → render appointments/create.ejs
       │
       ▼
   [Mulai ketik nama pasien di field "Pasien"]
       │
       ▼
   JavaScript → fetch('/api/patients?q=...') → dropdown saran
       │
       ├── Klik saran → field terisi dengan nama pasien
       │
       └── Tidak ada saran → indikator "+ Buat pasien baru"
       │
       ▼
   [Pilih dokter, isi tanggal, jam, keluhan]
       │
       ▼
POST /appointments (body: patient_text, doctor_id, ...)
       │
       ├── 🔍 findOrCreatePatient(patient_text)
       │   ├── Ditemukan di DB → pakai patient yang ada
       │   └── Tidak ditemukan → INSERT INTO patients (name) → pakai yang baru
       │
       ├── ✅ Sukses → INSERT INTO appointments → redirect ke /
       │
       └── ❌ Gagal → render form + error
```

### READ — Melihat Dashboard

```
GET / (setiap kali load)
       │
       ├── hitung today = new Date().toISOString().split('T')[0]
       │
       ├── SELECT appointments + JOIN patients + JOIN doctors 
       │   WHERE appointment_date = today
       │
       ├── SELECT COUNT(*), SUM(CASE status) GROUP BY status
       │   WHERE appointment_date = today
       │
       └── render index.ejs dengan { appointments, stats, today }
```

### READ — Melihat Detail Pasien

```
GET /patients/:id
       │
       ├── SELECT * FROM patients WHERE id = :id
       ├── SELECT appointments + JOIN doctors WHERE patient_id = :id
       └── render patients/detail.ejs dengan { patient, appointments }
```

### UPDATE — Reschedule Janji Temu

```
GET /appointments/:id/edit
       │
       ├── SELECT appointment + JOIN patient WHERE id = :id
       ├── SELECT semua doctors (untuk dropdown)
       └── render appointments/edit.ejs dengan data terisi
       │
       ▼
   [Ubah pasien, dokter, tanggal, jam, keluhan, status]
       │
       ▼
PUT /appointments/:id (via _method=PUT)
       │
       ├── 🔍 findOrCreatePatient(patient_text)
       ├── UPDATE appointments SET patient_id, doctor_id, date, time, status
       └── redirect ke /
```

### UPDATE — Ubah Status (Quick Action)

```
[Dashboard — klik tombol "Selesai"]
       │
       ▼
PATCH /appointments/:id/status (body: status=completed)
       │
       ├── UPDATE appointments SET status = 'completed'
       └── redirect ke /
```

### DELETE — Hapus Janji Temu

```
[Dashboard — klik tombol "Hapus"]
       │
       ├── confirm('Hapus janji temu ini?')
       │   ├── [Batal] → cancel
       │   └── [OK] → DELETE /appointments/:id (via _method=DELETE)
       │               │
       │               ├── DELETE FROM appointments WHERE id = :id
       │               └── redirect ke /
       │
       └── Soft delete alternatif: ubah status → "Batal" di form edit
```

---

## 🚀 Cara Instalasi & Menjalankan

### Prasyarat

- **Node.js** versi 18 atau lebih baru
  ```bash
  node --version
  # Contoh output: v18.17.0 atau v20.11.0
  ```
- **NPM** (bundled dengan Node.js)
  ```bash
  npm --version
  # Contoh output: 10.2.4
  ```
- **Browser** (Chrome, Firefox, Edge, dsb.)

### Langkah Instalasi

#### 1. Clone atau masuk ke direktori project

```bash
# Jika menggunakan git:
git clone https://github.com/username/pendaftaran_pasien-crud.git
cd pendaftaran_pasien-crud

# Atau jika project sudah ada di direktori ini:
cd /home/gopal-ichiro/Documents/pendaftaran_pasien-crud
```

#### 2. Install dependensi

```bash
npm install
```

Proses ini akan mengunduh dan menginstal:
- `express` — Framework web
- `better-sqlite3` — Database SQLite (native module, perlu kompilasi)
- `ejs` — Template engine
- `method-override` — HTTP method override

Output yang diharapkan:
```
added 114 packages, and audited 115 packages in 19s
```

#### 3. Jalankan server

```bash
npm start
```

Atau langsung dengan Node.js:

```bash
node server.js
```

Output yang diharapkan:
```
Seed data dokter berhasil ditambahkan
Aplikasi berjalan di http://localhost:3000
```

#### 4. Buka aplikasi

Buka browser dan akses:

```
http://localhost:3000
```

**Yang terjadi saat pertama kali dijalankan:**
1. File `hospital.db` dibuat (jika belum ada)
2. Tabel `patients`, `doctors`, `appointments` dibuat
3. 5 data dokter di-seed ke tabel `doctors`
4. Server siap menerima request

### Cara Menggunakan Aplikasi

1. **Registrasi Pasien**: Klik menu **Pasien** → **Daftarkan Pasien Baru** → Isi form → Submit
2. **Buat Janji Temu**: Klik menu **Janji Temu** → Ketik nama pasien (auto-suggest) → Pilih dokter → Isi tanggal/jam/keluhan → Submit
3. **Lihat Dashboard**: Halaman utama menampilkan janji temu hari ini
4. **Ubah Jadwal**: Klik **Edit** pada janji temu di dashboard
5. **Selesaikan Janji**: Klik **Selesai** pada janji temu di dashboard
6. **Hapus Janji**: Klik **Hapus** pada janji temu di dashboard

### Menghentikan Server

```bash
# Cara 1: Tekan Ctrl+C di terminal tempat server berjalan

# Cara 2: Cari PID dan kill
lsof -ti:3000
# Output: 12345
kill 12345

# Cara 3: Satu baris
lsof -ti:3000 | xargs kill
```

### Mereset Database

```bash
# Hentikan server terlebih dahulu
lsof -ti:3000 | xargs kill

# Hapus file database
rm hospital.db hospital.db-wal hospital.db-shm

# Jalankan ulang server (database akan dibuat ulang)
npm start
```

---

## 🔧 Menjalankan di Background Server

Agar server tetap berjalan meskipun terminal ditutup (berguna untuk penggunaan sehari-hari):

```bash
# Hentikan server yang berjalan (jika ada)
lsof -ti:3000 | xargs kill

# Jalankan di background dengan nohup
nohup node server.js > /tmp/klinik-server.log 2>&1 &

# Verifikasi server berjalan
curl -s -o /dev/null -w "HTTP %{http_code}\n" http://localhost:3000
# Output: HTTP 200
```

Untuk memeriksa log server:
```bash
tail -f /tmp/klinik-server.log
```

---

## 🐛 Troubleshooting

### 1. "Error: Cannot find module 'better-sqlite3'"

**Penyebab:** Dependensi belum diinstall.

**Solusi:**
```bash
npm install
```

### 2. "Error: listen EADDRINUSE :::3000"

**Penyebab:** Port 3000 sudah digunakan oleh proses lain (mungkin server sebelumnya masih berjalan).

**Solusi:**
```bash
# Hentikan proses yang menggunakan port 3000
lsof -ti:3000 | xargs kill

# Atau gunakan port lain
# Edit PORT di server.js: const PORT = 3001;
# Lalu akses http://localhost:3001
```

### 3. Halaman tidak berubah setelah perubahan kode

**Penyebab:** Cache browser.

**Solusi:** Refresh dengan hard reload:
- **Chrome/Windows/Linux**: `Ctrl + Shift + R`
- **Chrome/Mac**: `Cmd + Shift + R`
- Atau buka DevTools (F12) → tab Network → centang "Disable cache"

### 4. Data hilang setelah restart server

**Penyebab:** File `hospital.db` terhapus atau database di-reset.

**Solusi:** Jangan hapus file `hospital.db` jika ingin data tetap tersimpan. Database bersifat persisten selama file `hospital.db` tidak dihapus.

### 5. "NIK sudah terdaftar" padahal baru pertama kali input

**Penyebab:** NIK sudah digunakan oleh pasien lain (mungkin auto-create dari janji temu sebelumnya).

**Solusi:** Gunakan NIK yang berbeda, atau cek daftar pasien di menu **Pasien**.

### 6. "Pasien tidak ditemukan"

**Penyebab:** Nama/NIK yang diketik tidak cocok dengan data di database. Pencarian menggunakan LIKE (%text%), jadi "Budi" akan cocok dengan "Budi Santoso".

**Solusi:** 
- Registrasikan pasien terlebih dahulu melalui menu **Pasien** → **Daftarkan Pasien Baru**
- Atau biarkan sistem auto-create — cukup isi nama di form janji temu dan submit

### 7. Tombol "Selesai" tidak berfungsi

**Penyebab:** Status sudah `completed` atau `cancelled`. Tombol akan disable otomatis.

**Solusi:** Gunakan form **Edit** jika ingin mengubah status dari `completed` kembali ke `pending`.

---

## 📝 Lisensi

Project ini dibuat untuk tujuan edukasi dan pengembangan aplikasi CRUD sederhana dengan Node.js.

---

## 👨‍💻 Pengembang

Dibuat dengan ❤️ menggunakan Node.js, Express.js, SQLite, EJS, dan CSS murni.
