CREATE DATABASE IF NOT EXISTS gudangpro;
USE gudangpro;

CREATE TABLE IF NOT EXISTS barang (
    id INT AUTO_INCREMENT PRIMARY KEY,
    kode VARCHAR(30) NOT NULL UNIQUE,
    nama VARCHAR(120) NOT NULL,
    kategori VARCHAR(60) NOT NULL,
    jumlah INT NOT NULL DEFAULT 0,
    satuan VARCHAR(20) NOT NULL,
    harga DECIMAL(15,2) NOT NULL DEFAULT 0,
    kondisi ENUM('Baik', 'Rusak', 'Kadaluarsa') NOT NULL DEFAULT 'Baik',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO barang (kode, nama, kategori, jumlah, satuan, harga, kondisi) VALUES
('BRG001', 'Buku Tulis', 'Alat Tulis', 50, 'Pcs', 5000, 'Baik'),
('BRG002', 'Pensil 2B', 'Alat Tulis', 100, 'Pcs', 2500, 'Baik'),
('BRG003', 'Air Mineral', 'Minuman', 12, 'Karton', 35000, 'Baik'),
('BRG004', 'Mouse Wireless', 'Elektronik', 8, 'Pcs', 85000, 'Baik'),
('BRG005', 'Minyak Goreng', 'Makanan', 5, 'Liter', 18000, 'Baik');
