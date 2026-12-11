# Referensi Route & Endpoint HTTP IC-ERP (Versi Mendasar)

Dokumen ini mendaftar seluruh endpoint HTTP aktif pada **IC-ERP Versi Mendasar**:

---

## 1. Root & Autentikasi (`auth.routes.js`)
| Method | Path | Auth & Role | Respons |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Publik | Redirect `/dashboard` jika login, selain itu `/login` |
| `GET` | `/login` | Publik | Render `login.ejs` (atau redirect `/dashboard`) |
| `POST` | `/login` | Publik (CSRF) | Verifikasi `username` & `password`; sukses -> `/dashboard`, gagal -> `401` |
| `POST` | `/logout` | Publik (CSRF) | Hapus sesi & redirect `/login` |

## 2. Dashboard (`dashboard.routes.js`)
| Method | Path | Auth & Role | Respons |
| :--- | :--- | :--- | :--- |
| `GET` | `/dashboard` | Semua role | Statistik acara, pengguna, status kas personal, 5 acara terdekat, & polling terbaru |

## 3. Pengguna (`users.routes.js`)
| Method | Path | Auth & Role | Respons |
| :--- | :--- | :--- | :--- |
| `GET` | `/users` | `superadmin`, `admin` | Daftar & pencarian (`?q=`) pengguna |
| `GET` | `/users/new` | `superadmin` | Form tambah pengguna |
| `POST` | `/users` | `superadmin` (CSRF) | Simpan pengguna baru (`422` bila invalid/duplikat) |
| `GET` | `/users/:id/edit` | `superadmin` | Form edit pengguna |
| `POST` | `/users/:id/update` | `superadmin` (CSRF) | Update data pengguna |
| `POST` | `/users/:id/delete` | `superadmin` (CSRF) | Hapus pengguna |

## 4. Jadwal Acara (`schedules.routes.js`)
| Method | Path | Auth & Role | Respons |
| :--- | :--- | :--- | :--- |
| `GET` | `/schedules` | Semua role | Tabel jadwal acara + pencarian (`?q=`) |
| `GET` | `/schedules/new` | `superadmin`, `admin`, `acara` | Form tambah jadwal |
| `POST` | `/schedules` | `superadmin`, `admin`, `acara` (CSRF) | Simpan jadwal |
| `GET` | `/schedules/:id/edit` | `superadmin`, `admin`, `acara` | Form edit jadwal |
| `POST` | `/schedules/:id/update` | `superadmin`, `admin`, `acara` (CSRF) | Update jadwal |
| `POST` | `/schedules/:id/delete` | `superadmin`, `admin`, `acara` (CSRF) | Hapus jadwal |

## 5. Design Polling (`polls.routes.js`)
| Method | Path | Auth & Role | Respons |
| :--- | :--- | :--- | :--- |
| `GET` | `/polls` | Semua role | Daftar polling desain + persentase suara |
| `POST` | `/polls/:id/vote` | Semua role (CSRF) | Vote / pindah / batal suara |
| `GET` | `/polls/new` | `superadmin`, `publidok` | Form buat polling (2–8 opsi) |
| `POST` | `/polls` | `superadmin`, `publidok` (CSRF) | Simpan polling baru |
| `GET` | `/polls/:id/edit` | `superadmin`, `publidok` | Form edit polling |
| `POST` | `/polls/:id/update` | `superadmin`, `publidok` (CSRF) | Update polling |
| `POST` | `/polls/:id/delete` | `superadmin`, `publidok` (CSRF) | Hapus polling |

## 6. Keuangan / Kas Bulanan (`finances.routes.js`)
| Method | Path | Auth & Role | Respons |
| :--- | :--- | :--- | :--- |
| `GET` | `/keuangan` | `superadmin`, `bendahara`, `admin` | Matriks checklist kas 12 bulan |
| `POST` | `/keuangan/toggle` | `superadmin`, `bendahara` (CSRF) | Toggle status bayar bulanan (JSON AJAX atau redirect) |

## 7. Profil (`profile.routes.js`)
| Method | Path | Auth & Role | Respons |
| :--- | :--- | :--- | :--- |
| `GET` | `/profile` | Semua role | Halaman profil & ubah password |
| `POST` | `/profile/change-password` | Semua role (CSRF) | Ubah password akun aktif |
| `POST` | `/profile/upload-avatar` | Semua role (Multipart + `verifyCsrfManual`) | Upload avatar ke `public/uploads/avatars/` |
| `POST` | `/profile/remove-avatar` | Semua role (CSRF) | Hapus avatar saat ini |
