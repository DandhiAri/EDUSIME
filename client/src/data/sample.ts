// Data contoh — ganti dengan panggilan API saat backend dashboard siap.
export type StatusPresensi = "Alpa" | "Sakit" | "Izin";

export const kpis = [
  { label: "Total Siswa", value: "1.248", note: "+32 dari TA lalu" },
  { label: "Total Guru", value: "86", note: "74 PNS/PPPK · 12 honorer" },
  { label: "Total Kelas", value: "36", note: "X · XI · XII" },
  { label: "Total Mata Pelajaran", value: "24", note: "18 wajib · 6 peminatan" },
];

// Tambahkan ke src/data/sample.ts
export const rataRataNilai = [
  { ta: "2023/24", kelasX: 78.8, kelasXI: 79.9, kelasXII: 80.1 },
  { ta: "2024/25", kelasX: 79.9, kelasXI: 81.0, kelasXII: 81.2 },
  { ta: "2025/26", kelasX: 80.6, kelasXI: 82.3, kelasXII: 82.8 },
  { ta: "2026/27", kelasX: 81.2, kelasXI: 83.0, kelasXII: 83.1 },
];

export const ringkasanNilai = {
  kkm: 75,
  rataRataSaatIni: "82,4",
  selisih: "+0,5 poin dari TA lalu",
  catatanTerkait: "TA 2023/24 – 2026/27",
  alertBawahKkm: "47 siswa di bawah KKM pada ≥ 1 mapel",
};

export const pengumuman = [
  {
    id: "1",
    judul: "Jadwal Penilaian Akhir Semester",
    isi: "PAS Ganjil dimulai 7 Desember 2026. Input nilai UTS paling lambat 3 Desember.",
    meta: "Kurikulum · 2 jam lalu",
    highlight: true,
  },
  {
    id: "2",
    judul: "Rapat Dewan Guru",
    isi: "Senin, 30 November pukul 13.00 di Ruang Rapat.",
    meta: "Tata Usaha · Kemarin",
    highlight: false,
  },
  {
    id: "3",
    judul: "Verifikasi Data NISN",
    isi: "14 siswa kelas X belum memiliki NISN valid.",
    meta: "Admin · 26 Nov",
    highlight: false,
  },
];

export const presensi = [
  { key: "Hadir", n: 1172, color: "#4DA3FF" },
  { key: "Izin", n: 31, color: "#E5BE5A" },
  { key: "Sakit", n: 28, color: "#C99A1E" },
  { key: "Alpa", n: 17, color: "#F0508A" },
];

export const catatan: {
  nama: string;
  nis: string;
  kelas: string;
  status: StatusPresensi;
  note: string;
}[] = [
  {
    nama: "Aditya Pratama",
    nis: "2410123",
    kelas: "XII IPA 1",
    status: "Alpa",
    note: "Tidak ada keterangan, orang tua dihubungi",
  },
  {
    nama: "Salsabila Putri",
    nis: "2510087",
    kelas: "X-3",
    status: "Sakit",
    note: "Demam, surat dokter menyusul",
  },
  {
    nama: "Muhammad Rizki",
    nis: "2410245",
    kelas: "XI IPS 2",
    status: "Izin",
    note: "Acara keluarga di luar kota",
  },
  {
    nama: "Nadia Kusuma",
    nis: "2310061",
    kelas: "XII IPS 1",
    status: "Alpa",
    note: "Terlambat lebih dari 2 jam",
  },
  {
    nama: "Bagas Saputra",
    nis: "2510132",
    kelas: "X-5",
    status: "Sakit",
    note: "Dirawat di rumah",
  },
];

export const progres = [
  { kelas: "X-1", wali: "Dewi Anggraini, S.Pd.", siswa: 34, nilai: 100, rapor: 92 },
  { kelas: "X-2", wali: "Hendra Wijaya, S.Si.", siswa: 35, nilai: 88, rapor: 64 },
  { kelas: "XI IPA 1", wali: "Siti Nurhaliza, M.Pd.", siswa: 33, nilai: 96, rapor: 81 },
  { kelas: "XI IPS 2", wali: "Agus Setiawan, S.Pd.", siswa: 32, nilai: 57, rapor: 30 },
  { kelas: "XII IPA 1", wali: "Budi Santoso, M.Si.", siswa: 36, nilai: 94, rapor: 75 },
  { kelas: "XII IPS 1", wali: "Lestari Handayani, S.Pd.", siswa: 34, nilai: 45, rapor: 18 },
];