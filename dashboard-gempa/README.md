# Dashboard Gempa Bumi Indonesia 2022–2026

🌐 **Link deployment:** https://nama-project.vercel.app  ← ganti dengan URL Vercel kamu
📁 **Repository:** https://github.com/username/dashboard-gempa  ← ganti dengan link GitHub kamu

## Tujuan Dashboard
Indonesia berada di pertemuan beberapa lempeng tektonik sehingga gempa bumi sering terjadi. Dashboard ini dibuat untuk menjawab tiga pertanyaan dari data BMKG periode Januari 2022 – Juni 2026:
1. Bagaimana perubahan jumlah gempa yang tercatat dari bulan ke bulan?
2. Wilayah mana yang paling sering mengalami gempa?
3. Seberapa kuat gempa-gempa tersebut, apakah kebanyakan kecil atau besar?

## Sumber dan Deskripsi Dataset
- **Nama dataset:** Earthquakes in Indonesia
- **Sumber:** Kaggle, https://www.kaggle.com/datasets/kekavigi/earthquakes-in-indonesia (data asli dari Repositori Gempa BMKG)
- **File asli:** `katalog_gempa_v2.tsv`, berisi 176.384 catatan gempa dari November 2008 sampai 14 Juli 2026. File ini mencatat juga gempa di luar Indonesia, misalnya Filipina, Fiji, dan Kamchatka.
- **Pengolahan:** file asli berukuran 31 MB sehingga terlalu berat dibuka di browser. Skrip `scripts/olah_data.py` (pandas) menyaringnya menjadi `data/gempa_2022_2026.csv` (2,1 MB) dengan langkah:
  1. Mengambil kolom tanggal, kedalaman, magnitudo, dan lokasi.
  2. Membuang baris yang magnitudo atau lokasinya kosong.
  3. Mengambil periode 1 Januari 2022 – 30 Juni 2026. Juli 2026 tidak dipakai karena belum lengkap satu bulan.
  4. Mengambil gempa di wilayah Indonesia (11° LS – 6° LU, 95° – 141° BT) dan membuang gempa berlabel Filipina yang masih masuk kotak koordinat itu.
  5. Membulatkan magnitudo menjadi 1 angka di belakang koma, seperti yang diumumkan BMKG.

  Hasilnya **53.444 gempa**.

  | Kolom | Arti |
  |---|---|
  | `tanggal` | tanggal gempa (waktu UTC) |
  | `kedalaman` | kedalaman (km) |
  | `magnitudo` | kekuatan gempa |
  | `wilayah` | nama wilayah menurut BMKG |

  Pemisah kolomnya titik koma (`;`), karena ada nama wilayah yang mengandung koma.

## Isi Dashboard
**Kartu ringkasan (atas):** total gempa (53.444), rata-rata 32,5 gempa per hari, 751 gempa magnitudo ≥ 5, dan gempa terkuat (M 7,7 di Kepulauan Tanimbar, 9 Januari 2023).

1. **Line Chart: Jumlah Gempa per Bulan.** Menampilkan tren jumlah gempa yang tercatat setiap bulan selama 54 bulan. Jumlahnya naik-turun antara sekitar 450 dan 1.800 gempa per bulan. Yang terbanyak terjadi pada April 2025 (1.774 gempa), dan tahun 2025 secara keseluruhan lebih aktif dibanding tahun-tahun sebelumnya.
2. **Bar Chart: 10 Wilayah dengan Gempa Terbanyak.** Membandingkan jumlah gempa antarwilayah. Sulawesi paling banyak dengan 6.441 gempa (12,1% dari total), disusul Minahassa Peninsula (lengan utara Sulawesi) dan Jawa. Batangnya dibuat horizontal supaya nama wilayah mudah dibaca.
3. **Pie Chart: Proporsi Gempa Berdasarkan Magnitudo.** Menunjukkan komposisi kekuatan gempa: kecil (< 4), sedang (4–4,9), kuat (5–5,9), dan sangat kuat (≥ 6). Sekitar 83% gempa termasuk kecil, sedangkan gempa sangat kuat hanya 70 kejadian (0,1%). Warnanya makin gelap untuk gempa yang makin kuat.

Semua chart punya judul, label sumbu, dan tooltip (keterangan saat kursor diarahkan ke chart).

## Teknologi
- HTML, CSS, JavaScript
- Chart.js 4 (dari CDN jsDelivr)
- Python + pandas untuk menyaring data (`scripts/olah_data.py`)
- GitHub + Vercel untuk deployment

## Cara Menjalankan di Lokal
Data dibaca dari file CSV memakai `fetch()`, jadi `index.html` harus dibuka lewat server lokal, misalnya **Live Server** di VS Code (klik kanan `index.html` → Open with Live Server). Kalau dibuka dengan double click, browser memblokir pembacaan file CSV.

Untuk membuat ulang file data: unduh dataset dari Kaggle, taruh `katalog_gempa_v2.tsv` di folder `scripts/`, lalu jalankan `python olah_data.py` dari dalam folder itu.

## Struktur Folder
```
dashboard-gempa/
├── index.html              ← halaman dashboard
├── style.css               ← tampilan
├── app.js                  ← membaca CSV dan membuat chart
├── data/
│   └── gempa_2022_2026.csv ← data hasil saringan
├── scripts/
│   └── olah_data.py        ← skrip penyaring data
└── README.md
```

## Screenshot
![Tampilan dashboard](screenshot-desktop.png)
![Tampilan di HP](screenshot-hp.png)
← tambahkan screenshot setelah dashboard berjalan di Vercel

## Pembuat
[Nama] — [NIM]
