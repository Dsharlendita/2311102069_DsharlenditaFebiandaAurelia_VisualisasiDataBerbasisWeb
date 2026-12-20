// Dashboard Gempa Bumi Indonesia 2022-2026
// data diambil dari file csv di folder data/ (hasil saringan katalog_gempa_v2.tsv dari Kaggle, sumber asli BMKG)
// cara menyaringnya ada di scripts/olah_data.py

// periode data: Januari 2022 - Juni 2026
const tahunAwal = 2022;
const tahunAkhir = 2026;
const bulanTerakhir2026 = 6; // data 2026 hanya sampai Juni

// warna yang dipakai di chart
const warnaNavy = "#1e3a5f";
const warnaOranye = "#e4572e";

// kategori magnitudo untuk pie chart (warna makin gelap = makin kuat)
const daftarKategori = ["Kecil (< 4)", "Sedang (4 – 4,9)", "Kuat (5 – 5,9)", "Sangat kuat (≥ 6)"];
const warnaKategori = {
  "Kecil (< 4)": "#f6c177",
  "Sedang (4 – 4,9)": "#f08a4b",
  "Kuat (5 – 5,9)": "#e4572e",
  "Sangat kuat (≥ 6)": "#8c1c13",
};

const namaBulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

// variabel global untuk nyimpan data setelah csv dibaca
let dataGempa = [];

// ================= fungsi bantu =================

// format angka gaya indonesia, misal 53444 -> 53.444, 32.5 -> 32,5
function formatAngka(angka, desimal) {
  return angka.toLocaleString("id-ID", { minimumFractionDigits: desimal, maximumFractionDigits: desimal });
}

// kategori magnitudo
function cariKategori(mag) {
  if (mag < 4) {
    return "Kecil (< 4)";
  } else if (mag < 5) {
    return "Sedang (4 – 4,9)";
  } else if (mag < 6) {
    return "Kuat (5 – 5,9)";
  } else {
    return "Sangat kuat (≥ 6)";
  }
}

// ubah "2023-01-09" jadi "9 Januari 2023"
function formatTanggal(tanggal) {
  let bagian = tanggal.split("-");
  return parseInt(bagian[2]) + " " + namaBulan[parseInt(bagian[1]) - 1] + " " + bagian[0];
}

// ================= baca csv =================

// isi csv bentuknya:
// baris 1 = judul kolom (tanggal;kedalaman;magnitudo;wilayah), baris 2 dst = data
// pemisahnya titik koma (;) karena nama wilayah ada yang pakai koma, misal "Sumba Region, Indonesia"
function bacaCSV(teks) {
  let hasil = [];
  let baris = teks.trim().split("\n");
  for (let i = 1; i < baris.length; i++) {
    let kolom = baris[i].split(";");
    hasil.push({
      tanggal: kolom[0],
      bulan: kolom[0].slice(0, 7), // contoh: "2022-01"
      kedalaman: parseFloat(kolom[1]),
      mag: parseFloat(kolom[2]),
      wilayah: kolom[3].trim(),
    });
  }
  return hasil;
}

async function ambilData() {
  let respon = await fetch("data/gempa_2022_2026.csv");
  if (!respon.ok) {
    throw new Error("file data/gempa_2022_2026.csv tidak ketemu");
  }
  let teks = await respon.text();
  dataGempa = bacaCSV(teks);

  // cek sederhana biar ketahuan kalau ada yang salah
  if (dataGempa.length == 0) {
    throw new Error("data gempa kosong");
  }
}

// ================= KPI =================

// animasi angka naik dari 0 (count-up)
function animasiAngka(id, target, desimal) {
  let el = document.getElementById(id);
  let sekarang = 0;
  let langkah = target / 60; // kira-kira 60 frame
  let timer = setInterval(function () {
    sekarang = sekarang + langkah;
    if (sekarang >= target) {
      sekarang = target;
      clearInterval(timer);
    }
    el.textContent = formatAngka(sekarang, desimal);
  }, 20);
}

function isiKPI() {
  let total = dataGempa.length;

  // jumlah hari dari 1 jan 2022 sampai 30 juni 2026
  let hariAwal = new Date(tahunAwal, 0, 1);
  let hariAkhir = new Date(tahunAkhir, bulanTerakhir2026 - 1, 30);
  let jumlahHari = Math.round((hariAkhir - hariAwal) / (1000 * 60 * 60 * 24)) + 1;

  // hitung gempa kuat (>= 5) dan cari yang paling kuat
  let jumlahKuat = 0;
  let terkuat = dataGempa[0];
  for (let g of dataGempa) {
    if (g.mag >= 5) jumlahKuat++;
    if (g.mag > terkuat.mag) terkuat = g;
  }

  animasiAngka("kpiTotal", total, 0);
  animasiAngka("kpiPerHari", total / jumlahHari, 1);
  animasiAngka("kpiKuat", jumlahKuat, 0);
  document.getElementById("kpiKuatPersen").textContent = formatAngka(jumlahKuat / total * 100, 1) + "% dari semua gempa";

  document.getElementById("kpiMaks").textContent = "M " + formatAngka(terkuat.mag, 1);
  document.getElementById("kpiMaksKet").textContent = terkuat.wilayah.replace(", Indonesia", "") + ", " + formatTanggal(terkuat.tanggal);
}

// ================= Chart 1: line jumlah gempa per bulan =================

function buatLineChart() {
  // hitung jumlah gempa tiap bulan, misal hitung["2022-01"] = 1010
  let hitung = {};
  for (let g of dataGempa) {
    if (hitung[g.bulan] == undefined) {
      hitung[g.bulan] = 0;
    }
    hitung[g.bulan]++;
  }

  // susun label dan data dari Januari 2022 sampai Juni 2026
  let labelBulan = [];
  let jumlahPerBulan = [];
  for (let t = tahunAwal; t <= tahunAkhir; t++) {
    for (let b = 1; b <= 12; b++) {
      if (t == tahunAkhir && b > bulanTerakhir2026) break;

      // bulan 1-9 ditambah 0 di depan, jadi "01" ... "09"
      let teksBulan = String(b);
      if (b < 10) {
        teksBulan = "0" + b;
      }
      let kunci = t + "-" + teksBulan; // contoh: "2022-01"

      let jumlah = 0;
      if (hitung[kunci] != undefined) {
        jumlah = hitung[kunci];
      }

      labelBulan.push(namaBulan[b - 1].slice(0, 3) + " " + t); // contoh: "Jan 2022"
      jumlahPerBulan.push(jumlah);
    }
  }

  new Chart(document.getElementById("lineChart"), {
    type: "line",
    data: {
      labels: labelBulan,
      datasets: [{
        label: "Jumlah gempa",
        data: jumlahPerBulan,
        borderColor: warnaOranye,
        backgroundColor: "rgba(228, 87, 46, 0.12)",
        fill: true,
        tension: 0.3,
        pointRadius: 3,
        pointBackgroundColor: warnaOranye,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { title: { display: true, text: "Bulan" }, ticks: { maxTicksLimit: 12 } },
        y: { beginAtZero: true, title: { display: true, text: "Jumlah gempa" } },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (context) {
              return formatAngka(context.parsed.y, 0) + " gempa";
            },
          },
        },
      },
    },
  });
}

// ================= Chart 2: bar 10 wilayah terbanyak =================

function buatBarChart() {
  // hitung jumlah gempa tiap wilayah
  let hitung = {};
  for (let g of dataGempa) {
    if (hitung[g.wilayah] == undefined) {
      hitung[g.wilayah] = 0;
    }
    hitung[g.wilayah]++;
  }

  // ubah jadi array lalu urutkan dari yang terbanyak
  let daftar = [];
  for (let nama in hitung) {
    daftar.push({ nama: nama, jumlah: hitung[nama] });
  }
  daftar.sort(function (a, b) { return b.jumlah - a.jumlah; });
  let top10 = daftar.slice(0, 10);

  // pisahkan nama dan jumlah untuk labels dan data chart
  let labelWilayah = [];
  let jumlahWilayah = [];
  for (let w of top10) {
    labelWilayah.push(w.nama.replace(", Indonesia", ""));
    jumlahWilayah.push(w.jumlah);
  }

  new Chart(document.getElementById("barChart"), {
    type: "bar",
    data: {
      labels: labelWilayah,
      datasets: [{
        label: "Jumlah gempa",
        data: jumlahWilayah,
        backgroundColor: warnaNavy,
        borderRadius: 6,
      }],
    },
    options: {
      indexAxis: "y", // biar batangnya horizontal
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { beginAtZero: true, title: { display: true, text: "Jumlah gempa" } },
        y: { title: { display: true, text: "Wilayah" } },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (context) {
              let persen = context.parsed.x / dataGempa.length * 100;
              return formatAngka(context.parsed.x, 0) + " gempa (" + formatAngka(persen, 1) + "% dari total)";
            },
          },
        },
      },
    },
  });
}

// ================= Chart 3: pie proporsi magnitudo =================

function buatPieChart() {
  let jumlahPerKategori = [];
  for (let k of daftarKategori) {
    let jumlah = 0;
    for (let g of dataGempa) {
      if (cariKategori(g.mag) == k) jumlah++;
    }
    jumlahPerKategori.push(jumlah);
  }

  new Chart(document.getElementById("pieChart"), {
    type: "pie",
    data: {
      labels: daftarKategori,
      datasets: [{
        data: jumlahPerKategori,
        backgroundColor: daftarKategori.map(function (k) { return warnaKategori[k]; }),
        borderColor: "#ffffff",
        borderWidth: 2,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "bottom", labels: { boxWidth: 14 } },
        tooltip: {
          callbacks: {
            label: function (context) {
              let persen = context.parsed / dataGempa.length * 100;
              return formatAngka(context.parsed, 0) + " gempa (" + formatAngka(persen, 1) + "%)";
            },
          },
        },
      },
    },
  });
}

// ================= jalankan semua =================

async function mulai() {
  // pengaturan umum chart.js
  Chart.defaults.font.family = "Plus Jakarta Sans, sans-serif";
  Chart.defaults.color = "#6b7280";

  try {
    await ambilData();
  } catch (err) {
    console.log(err);
    let kotak = document.getElementById("pesanError");
    kotak.textContent = "Data gagal dimuat: " + err.message +
      ". Kalau index.html dibuka langsung (double click), coba pakai Live Server di VS Code.";
    kotak.hidden = false;
    return;
  }

  isiKPI();
  buatLineChart();
  buatBarChart();
  buatPieChart();
}

mulai();
