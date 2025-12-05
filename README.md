# 💰 Sistem Donasi - Backend API (Next.js + Supabase)

Backend API untuk platform donasi dengan fitur:
- Manajemen campaign donasi
- Donasi user & perhitungan total donasi
- Leaderboard donatur
- Upload gambar campaign (Supabase Storage)
- Autentikasi & otorisasi (Admin / User)
- Data validation & error handling (Zod)
- API security berbasis JWT

---

## 📂 Tech Stack
| Komponen | Teknologi |
|---------|-----------|
| Backend Framework | Next.js (App Router) |
| Database | Supabase PostgreSQL |
| Storage | Supabase Storage |
| Auth | Supabase Auth |
| Validation | Zod |
| Language | TypeScript |

---

## 📁 Struktur Folder
\`\`\`
src/
  app/
    api/
      auth/
        signup/route.ts
        login/route.ts
      campaigns/
        route.ts              # GET all / POST create (admin)
        [id]/route.ts         # GET detail campaign
        upload/route.ts       # POST upload image (admin)
      donations/route.ts      # POST donation (user)
      leaderboard/route.ts    # GET ranking donor
  lib/
    supabase.ts
    middleware.ts
    validation.ts
\`\`\`

---

## 🔑 Konfigurasi Environment
Buat file `.env.local`:

\`\`\`
SUPABASE_URL=YOUR_SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
\`\`\`

> ⚠️ `SERVICE_ROLE_KEY` hanya digunakan di backend (jangan pernah expose ke frontend/public).

---

## 🗄️ Schema Database (Supabase)
Table yang digunakan:

### `users`
| Field | Type | Note |
|-------|------|------|
| id | uuid | PK (sinkron dengan auth.users) |
| email | text | unik |
| name | text | optional |
| is_admin | boolean | role user/admin |
| created_at | timestamptz | default now |

### `campaigns`
| Field | Type |
|-------|------|
| id | uuid (PK) |
| title | text |
| description | text |
| goal | numeric |
| total_donation | numeric |
| image_url | text |
| created_at | timestamptz |

### `donations`
| Field | Type |
|-------|------|
| id | uuid (PK) |
| user_id | uuid FK -> users.id |
| campaign_id | uuid FK -> campaigns.id |
| amount | numeric |
| created_at | timestamptz |

### Function Leaderboard
\`\`\`sql
create or replace function leaderboard_donatur()
returns table (
  user_id uuid,
  total_donation numeric,
  email text
)
language sql
as $$
  select d.user_id, sum(d.amount), u.email
  from donations d
  join users u on u.id = d.user_id
  group by d.user_id, u.email
  order by total_donation desc;
$$;
\`\`\`

---

## 🔐 Autentikasi & Authorization
| Akses | Endpoint | Role |
|-------|----------|------|
| Signup | POST `/api/auth/signup` | Public |
| Login | POST `/api/auth/login` | Public |
| Buat Campaign | POST `/api/campaigns` | **Admin** |
| Upload Gambar | POST `/api/campaigns/upload` | **Admin** |
| Donasi | POST `/api/donations` | **User (login)** |

JWT Token dikirim via header:
\`\`\`
Authorization: Bearer <access_token>
\`\`\`

---

## 🧪 Cara Testing via Postman

| Step | Endpoint | Note |
|-------|----------|------|
| 1. Signup | POST `/api/auth/signup` | email + password |
| 2. Login | POST `/api/auth/login` | mendapatkan `access_token` |
| 3. (Opsional) Set user sebagai admin | update `is_admin = true` di Supabase |
| 4. Buat campaign | POST `/api/campaigns` | Requires Admin |
| 5. Upload image | POST `/api/campaigns/upload` | Form-data + Admin |
| 6. Donasi | POST `/api/donations` | Requires User |
| 7. Leaderboard | GET `/api/leaderboard` | Return ranking donor |

Contoh header:
\`\`\`
Authorization: Bearer <token>
Content-Type: application/json
\`\`\`

---

## 📌 Endpoint Ringkasan

| Method | Endpoint | Keterangan |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register user |
| POST | `/api/auth/login` | Login + JWT |
| GET | `/api/campaigns` | Daftar campaign |
| POST | `/api/campaigns` | Buat campaign (Admin) |
| GET | `/api/campaigns/:id` | Detail campaign |
| POST | `/api/campaigns/upload` | Upload gambar campaign (Admin) |
| POST | `/api/donations` | Kirim donasi |
| GET | `/api/leaderboard` | Ranking donatur |

---

## 🔧 Menjalankan Project
\`\`\`
npm install
npm run dev
\`\`\`

Server berjalan default:
\`\`\`
http://localhost:3000
\`\`\`

---

## 🛡️ Keamanan API
✔ Supabase Service Role hanya digunakan di backend  
✔ Route tertentu memerlukan role `admin`  
✔ Donasi hanya menerima `user_id` dari token, bukan dari request body  
✔ Validation Zod pada semua input request  

---

## 📑 Pengembangan Selanjutnya (opsional)
Fitur ekspansi yang direkomendasikan:
- Update & delete campaign
- Pagination campaign
- Email / WhatsApp notifikasi saat donasi
- Midtrans / Xendit pembayaran gateway
- Dashboard admin web panel

---
