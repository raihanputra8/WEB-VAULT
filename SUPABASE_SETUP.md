# ⚡ Panduan & Skrip SQL Setup Supabase - NISKALA VAULT

Aplikasi **NISKALA VAULT** telah dilengkapi dengan integrasi database **Supabase** secara gratis & otomatis.

---

## 🛠️ Langkah 1: Buat Proyek Supabase
1. Buka [https://supabase.com](https://supabase.com) dan buat akun/login.
2. Klik **New Project** dan beri nama proyek (misal: `niskala-vault`).
3. Setelah proyek selesai dibuat, masuk ke menu **Settings** -> **API**.
4. Salin **Project URL** dan **anon / public key**.

---

## 🔑 Langkah 2: Isi File `.env` Aplikasi
Buka file `.env` di direktori aplikasi Anda dan isi credentials dari Supabase:

```env
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📜 Langkah 3: Eksekusi Skrip SQL di Supabase
Buka **SQL Editor** di dashboard Supabase Anda, tempelkan skrip SQL berikut, lalu klik **RUN**:

```sql
-- 1. Buat Tabel Aset (assets)
CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  asset_code TEXT NOT NULL,
  category TEXT NOT NULL,
  condition TEXT,
  status TEXT DEFAULT 'available',
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Buat Tabel Pinjaman (loans)
CREATE TABLE IF NOT EXISTS loans (
  id TEXT PRIMARY KEY,
  asset_id TEXT REFERENCES assets(id) ON DELETE CASCADE,
  borrower_name TEXT NOT NULL,
  borrow_date DATE NOT NULL,
  expected_return_date DATE NOT NULL,
  actual_return_date DATE,
  purpose TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Buat Tabel Pengguna & Role (users)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  role TEXT DEFAULT 'user',
  picture TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Matikan RLS untuk kemudahan Demo Public API
ALTER TABLE assets DISABLE ROW LEVEL SECURITY;
ALTER TABLE loans DISABLE ROW LEVEL SECURITY;
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- 5. Opsional: Data Awal Demo Aset
INSERT INTO assets (id, name, asset_code, category, condition, status, image_url) VALUES
('ast-01', 'Sony Alpha A7 IV Kit 28-70mm', 'CAM-001', 'Camera', 'Kondisi normal', 'available', 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=800'),
('ast-02', 'MacBook Pro 16" M3 Max 36GB', 'GDT-001', 'Gadget', 'Performa 100%', 'available', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=800'),
('ast-03', 'Sennheiser HD 800 S Studio Headphone', 'AUD-001', 'Audio', 'Kabel original', 'borrowed', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800')
ON CONFLICT (id) DO NOTHING;
```

---

## 🎯 Indikator Status di Aplikasi:
- **`Supabase Cloud Connected`**: Terhubung secara terpusat ke cloud database Supabase.
- **`Local Storage Sync`**: Berjalan secara offline/lokal jika URL & Key belum diisi di `.env`.
