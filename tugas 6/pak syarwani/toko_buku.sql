CREATE DATABASE IF NOT EXISTS toko_buku;
USE toko_buku;

CREATE TABLE pelanggan (
  id_pelanggan INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  telepon VARCHAR(20)
);

CREATE TABLE buku (
  id_buku INT AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(150) NOT NULL,
  penulis VARCHAR(100) NOT NULL,
  harga DECIMAL(12, 2) NOT NULL,
  stok INT NOT NULL DEFAULT 0
);

CREATE TABLE pesanan (
  id_pesanan INT AUTO_INCREMENT PRIMARY KEY,
  id_pelanggan INT NOT NULL,
  id_buku INT NOT NULL,
  jumlah INT NOT NULL,
  tanggal_pesan DATE NOT NULL,
  FOREIGN KEY (id_pelanggan) REFERENCES pelanggan(id_pelanggan),
  FOREIGN KEY (id_buku) REFERENCES buku(id_buku)
);
-- 5 data buku (beberapa dibuat stok < 5 untuk pengujian poin 3)
INSERT INTO buku (judul, penulis, harga, stok) VALUES
('Dasar Pemrograman Web', 'Rina Kusuma', 85000, 12),
('Struktur Data & Algoritma', 'Budi Santoso', 110000, 3),
('Basis Data Relasional', 'Dewi Anggraini', 95000, 4),
('Jaringan Komputer Modern', 'Andi Pratama', 125000, 8),
('Keamanan Informasi', 'Siti Rahmawati', 140000, 2);

-- 3 data pelanggan
INSERT INTO pelanggan (nama, email, telepon) VALUES
('Nadia Putri', 'nadia@example.com', '081234567801'),
('Dimas Saputra', 'dimas@example.com', '081234567802'),
('Rizky Hidayat', 'rizky@example.com', '081234567803');

-- Contoh data pesanan agar pelanggan id_pelanggan = 1 sudah punya riwayat pesanan
INSERT INTO pesanan (id_pelanggan, id_buku, jumlah, tanggal_pesan) VALUES
(1, 2, 1, '2026-11-20');
SELECT id_buku, judul, penulis, harga, stok
FROM buku
WHERE stok < 5
ORDER BY harga DESC;
UPDATE buku
SET harga = harga * 1.1;

-- Cek hasilnya
SELECT id_buku, judul, harga, stok FROM buku;
DELETE FROM pelanggan
WHERE id_pelanggan = 1;