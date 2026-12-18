# SIM Sekolah

**SIM Sekolah (Sistem Informasi Manajemen Sekolah)** adalah aplikasi berbasis web yang digunakan untuk membantu mengelola berbagai data dan aktivitas administrasi sekolah secara terintegrasi.

Aplikasi ini menyediakan sistem pengelolaan data akademik dan administrasi sekolah dalam satu platform, sehingga data seperti siswa, guru, kelas, mata pelajaran, nilai, absensi, dan jadwal dapat dikelola secara terstruktur.

---

## Fungsi Utama

SIM Sekolah memiliki beberapa fungsi utama untuk mendukung pengelolaan informasi sekolah, antara lain:

* Mengelola data siswa
* Mengelola data guru
* Mengelola data kelas
* Mengelola data mata pelajaran
* Mengelola nilai siswa
* Mengelola absensi siswa
* Mengelola jadwal pelajaran
* Menyediakan informasi akademik
* Menyediakan dashboard dan ringkasan data sekolah
* Mengatur pengguna berdasarkan hak akses

---

## Fitur

### Dashboard

Dashboard memberikan ringkasan informasi sekolah dalam satu halaman.

Informasi yang dapat ditampilkan antara lain:

* Jumlah siswa
* Jumlah guru
* Jumlah kelas
* Jumlah mata pelajaran
* Ringkasan absensi
* Ringkasan nilai
* Informasi atau pengumuman terbaru

---

### Manajemen Siswa

Digunakan untuk mengelola data siswa.

Fitur:

* Melihat daftar siswa
* Menambahkan siswa
* Melihat detail siswa
* Mengubah data siswa
* Menghapus siswa
* Mencari siswa
* Memfilter data siswa

Data siswa dapat mencakup:

* Nama
* NIS
* NISN
* Jenis kelamin
* Tempat dan tanggal lahir
* Alamat
* Email
* Nomor telepon
* Kelas

---

### Manajemen Guru

Digunakan untuk mengelola data guru.

Fitur:

* Melihat daftar guru
* Menambahkan guru
* Melihat detail guru
* Mengubah data guru
* Menghapus guru
* Mencari guru

Data guru dapat mencakup:

* Nama
* NIP
* NIK
* Jenis kelamin
* Mata pelajaran
* Email
* Nomor telepon
* Alamat

---

### Manajemen Kelas

Digunakan untuk mengatur data kelas dan pembagian siswa.

Fitur:

* Melihat daftar kelas
* Menambahkan kelas
* Mengubah kelas
* Menghapus kelas
* Melihat daftar siswa dalam kelas
* Menentukan wali kelas

Contoh:

```text
X RPL 1
X RPL 2
XI RPL 1
XI RPL 2
XII RPL 1
```

---

### Manajemen Mata Pelajaran

Digunakan untuk mengelola mata pelajaran yang tersedia di sekolah.

Fitur:

* Melihat mata pelajaran
* Menambahkan mata pelajaran
* Mengubah mata pelajaran
* Menghapus mata pelajaran
* Menentukan guru pengampu

---

### Manajemen Nilai

Digunakan untuk mencatat dan mengelola nilai siswa.

Fitur:

* Input nilai
* Mengubah nilai
* Melihat nilai siswa
* Melihat nilai berdasarkan kelas
* Melihat nilai berdasarkan mata pelajaran
* Rekap nilai

Jenis nilai dapat dikembangkan sesuai kebutuhan sekolah, seperti:

* Tugas
* Ulangan
* UTS
* UAS
* Nilai akhir

---

### Manajemen Absensi

Digunakan untuk mencatat kehadiran siswa.

Status kehadiran:

* Hadir
* Izin
* Sakit
* Alpa

Fitur:

* Input absensi
* Mengubah absensi
* Melihat riwayat absensi
* Rekap absensi
* Melihat absensi berdasarkan siswa
* Melihat absensi berdasarkan kelas
* Melihat absensi berdasarkan tanggal

---

### Manajemen Jadwal

Digunakan untuk mengatur jadwal kegiatan pembelajaran.

Informasi jadwal dapat mencakup:

* Hari
* Jam
* Kelas
* Mata pelajaran
* Guru
* Ruangan

Contoh:

| Hari  | Jam           | Kelas   | Mata Pelajaran | Guru   |
| ----- | ------------- | ------- | -------------- | ------ |
| Senin | 07:00 - 08:30 | X RPL 1 | Pemrograman    | Guru A |
| Senin | 08:30 - 10:00 | X RPL 1 | Basis Data     | Guru B |

---

### Manajemen Pengguna

Digunakan untuk mengatur pengguna yang dapat mengakses sistem.

Role yang direncanakan:

* **Admin** — mengelola data dan konfigurasi sistem
* **Guru** — mengelola data pembelajaran seperti nilai dan absensi
* **Siswa** — melihat informasi akademik miliknya

Setiap role memiliki hak akses yang berbeda.

---

### Pengumuman

Digunakan untuk menyampaikan informasi kepada pengguna sistem.

Contoh:

* Pengumuman sekolah
* Informasi ujian
* Informasi kegiatan
* Informasi jadwal
* Informasi akademik

---

# Teknologi

## Frontend

* React
* Vite
* TypeScript
* Tailwind CSS
* shadcn/ui

## Backend

* Node.js
* Express.js
* TypeScript
* tsx

## Database

* MongoDB
* MongoDB Node.js Driver

---

# License

This project is developed for educational and school management purposes.
