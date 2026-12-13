# Jadwal Appointment Coach

Web app kecil buat menyusun jadwal appointment mingguan seorang coach
profesional. Saya buat ini sebagai proyek konsep untuk portofolio,
berdasarkan brief Portolabs
["Appointment Schedule Untuk Seorang Coach Profesional"](https://portolabs.id/app/brief/appointment-schedule-untuk-seorang-coach-profesional)
(oleh Portolabs). Ini bukan pekerjaan klien berbayar, dan semua nama
klien di dalamnya adalah data contoh, bukan klien sungguhan.

Brief-nya sendiri cuma satu baris: menyusun jadwal appointment mingguan
secara rapi dan mudah dipahami menggunakan Google Calendar. Jadi saya
tafsirkan jadi web app yang jadwalnya bisa diekspor ke Google Calendar.

## Fitur

- Tampilan jadwal per minggu (Senin–Minggu), bisa geser minggu
  lalu/depan, hari ini ditandai.
- Tambah, edit, dan hapus appointment: nama klien, tanggal, jam mulai,
  durasi, jenis sesi (Karier, Bisnis, Life coaching, Follow-up,
  Konsultasi awal), mode online/offline, status, dan catatan.
- Deteksi bentrok otomatis: sesi yang jamnya tumpang tindih di hari
  yang sama ditolak, lengkap dengan keterangan sesi mana yang tabrakan.
  Sesi yang nempel persis (selesai 10:00, berikutnya mulai 10:00)
  tidak dianggap bentrok, dan sesi batal tidak menghalangi slot.
- Ringkasan minggu yang sedang dibuka: jumlah sesi, total jam coaching,
  online vs offline, yang sudah selesai, dan yang batal.
- Cari nama klien, filter status dan mode.
- Ekspor CSV buat diolah di spreadsheet.
- Ekspor file `.ics` yang bisa diimpor ke Google Calendar
  (Settings → Import & export → Import), sesuai arah brief-nya.
- Data tersimpan di browser lewat localStorage, ada tombol reset
  ke data contoh. Data contoh dibuat relatif terhadap minggu berjalan,
  jadi halaman langsung kelihatan hidup kapan pun dibuka.
- Responsif di HP dan desktop, ada meta SEO/Open Graph dan data
  terstruktur JSON-LD.

## Cara menjalankan

Tidak perlu install apa-apa. Buka `index.html` langsung di browser,
atau jalankan server lokal:

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Tes

Logika intinya (deteksi bentrok, hitung minggu, statistik, ekspor
CSV/.ics) dipisah di `logic.js` supaya bisa dites tanpa browser:

```bash
node test_logic.js
```

Hasil tes terakhir: **27 dari 27 lulus** — termasuk sesi nempel yang
tidak bentrok, sesi batal yang tidak menghalangi, Senin untuk hari
Minggu, validasi lewat tengah malam, quoting CSV, dan format `.ics`.
Halaman juga saya cek lewat server lokal dan semua file ter-load
dengan status HTTP 200.

## Struktur file

| File | Isi |
|---|---|
| `index.html` | Halaman utama, form appointment, footer label proyek konsep |
| `styles.css` | Tampilan, grid mingguan responsif |
| `logic.js` | Logika murni: bentrok, minggu, statistik, CSV, .ics |
| `app.js` | UI: render minggu, form, filter, localStorage, ekspor |
| `test_logic.js` | Tes otomatis untuk `logic.js` |
| `robots.txt`, `sitemap.xml` | Pendukung SEO |

## Teknologi

HTML, CSS, dan JavaScript biasa tanpa framework dan tanpa build step.
Saya sengaja pisahkan logika dari UI supaya aturan bentrok dan ekspor
kalendernya gampang dites dan gampang dipakai ulang.

---

Dibuat oleh Muhammad Aditiya Fieri Gunawan sebagai proyek konsep
portofolio berdasarkan brief Portolabs di atas.
