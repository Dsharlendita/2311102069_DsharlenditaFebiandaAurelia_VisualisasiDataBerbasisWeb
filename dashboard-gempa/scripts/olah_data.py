# Menyaring katalog_gempa_v2.tsv (Kaggle) menjadi data/gempa_2022_2026.csv
# Cara pakai: taruh katalog_gempa_v2.tsv di folder yang sama dengan skrip ini, lalu jalankan
#   python olah_data.py
import pandas as pd

gempa = pd.read_csv("katalog_gempa_v2.tsv", sep="\t", low_memory=False)

# ambil kolom yang dipakai saja
gempa = gempa[["datetime", "latitude", "longitude", "depth", "magnitude", "location"]]

# buang baris yang magnitudo atau lokasinya kosong
gempa = gempa.dropna(subset=["magnitude", "location"])

# periode Januari 2022 - Juni 2026 (Juli 2026 belum lengkap)
gempa["tanggal"] = gempa["datetime"].str[:10]
gempa = gempa[(gempa["tanggal"] >= "2022-01-01") & (gempa["tanggal"] <= "2026-06-30")]

# hanya wilayah Indonesia: kotak koordinat 11 LS - 6 LU, 95 - 141 BT
gempa = gempa[(gempa["latitude"] >= -11) & (gempa["latitude"] <= 6)]
gempa = gempa[(gempa["longitude"] >= 95) & (gempa["longitude"] <= 141)]

# kotak itu masih memuat sebagian Filipina selatan, jadi dibuang
gempa = gempa[~gempa["location"].str.contains("Philippine|Mindanao")]

# magnitudo dibulatkan 1 angka di belakang koma (seperti yang diumumkan BMKG)
gempa["magnitude"] = gempa["magnitude"].round(1)

hasil = gempa[["tanggal", "depth", "magnitude", "location"]]
hasil.columns = ["tanggal", "kedalaman", "magnitudo", "wilayah"]

# pakai pemisah ";" karena nama wilayah ada yang mengandung koma
hasil.to_csv("../data/gempa_2022_2026.csv", sep=";", index=False)
print("Selesai:", len(hasil), "gempa disimpan ke data/gempa_2022_2026.csv")
