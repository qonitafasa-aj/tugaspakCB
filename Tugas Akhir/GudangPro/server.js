require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const mysql = require("mysql2/promise");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "gudangpro",
  port: Number(process.env.DB_PORT || 3306)
};

let pool;

async function startServer() {
  try {
    pool = mysql.createPool({
      ...dbConfig,
      waitForConnections: true,
      connectionLimit: 10,
      decimalNumbers: true
    });

    await pool.query("SELECT 1");
    console.log("Berhasil terhubung ke database MySQL.");

    app.listen(PORT, () => {
      console.log(`GudangPro berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Gagal terhubung ke MySQL:", error.message);
    console.error("Periksa MySQL, database, dan pengaturan file .env.");
    process.exit(1);
  }
}

function validasiBarang(data) {
  const { kode, nama, kategori, jumlah, satuan, harga, kondisi } = data;
  if (
    !String(kode || "").trim() ||
    !String(nama || "").trim() ||
    !String(kategori || "").trim() ||
    !String(satuan || "").trim() ||
    jumlah === "" || jumlah === undefined ||
    harga === "" || harga === undefined
  ) {
    return "Semua kolom wajib diisi.";
  }

  if (!Number.isInteger(Number(jumlah)) || Number(jumlah) < 0) {
    return "Jumlah harus berupa bilangan bulat nol atau lebih.";
  }
  if (!Number.isFinite(Number(harga)) || Number(harga) < 0) {
    return "Harga harus berupa angka nol atau lebih.";
  }
  if (!["Baik", "Rusak", "Kadaluarsa"].includes(kondisi)) {
    return "Pilihan kondisi tidak valid.";
  }
  return null;
}

// GET: mengambil data, pencarian, sorting, dan ringkasan
app.get("/api/barang", async (req, res) => {
  try {
    const search = String(req.query.search || "").trim();
    const sort = String(req.query.sort || "nama");
    const order = String(req.query.order || "ASC").toUpperCase();

    const kolomDiizinkan = {
      kode: "kode",
      nama: "nama",
      kategori: "kategori",
      jumlah: "jumlah",
      harga: "harga",
      kondisi: "kondisi"
    };
    const kolom = kolomDiizinkan[sort] || "nama";
    const arah = order === "DESC" ? "DESC" : "ASC";

    const like = `%${search}%`;
    const [rows] = await pool.execute(
      `SELECT id, kode, nama, kategori, jumlah, satuan, harga, kondisi
       FROM barang
       WHERE kode LIKE ? OR nama LIKE ? OR kategori LIKE ?
       ORDER BY ${kolom} ${arah}`,
      [like, like, like]
    );

    const [[summary]] = await pool.query(
      `SELECT COUNT(*) AS jenis_barang,
              COALESCE(SUM(jumlah), 0) AS total_stok,
              COALESCE(SUM(jumlah * harga), 0) AS nilai_stok,
              COALESCE(SUM(CASE WHEN jumlah <= 10 THEN 1 ELSE 0 END), 0) AS stok_menipis
       FROM barang`
    );

    res.json({ data: rows, summary });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data barang." });
  }
});

// POST: menambah barang
app.post("/api/barang", async (req, res) => {
  const errorValidasi = validasiBarang(req.body);
  if (errorValidasi) return res.status(400).json({ message: errorValidasi });

  const { kode, nama, kategori, jumlah, satuan, harga, kondisi } = req.body;
  try {
    const [result] = await pool.execute(
      `INSERT INTO barang (kode, nama, kategori, jumlah, satuan, harga, kondisi)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [kode.trim(), nama.trim(), kategori, Number(jumlah), satuan, Number(harga), kondisi]
    );
    res.status(201).json({ message: "Barang berhasil ditambahkan.", id: result.insertId });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Kode barang sudah digunakan." });
    }
    console.error(error);
    res.status(500).json({ message: "Gagal menambahkan barang." });
  }
});

// PUT: mengubah barang
app.put("/api/barang/:id", async (req, res) => {
  const errorValidasi = validasiBarang(req.body);
  if (errorValidasi) return res.status(400).json({ message: errorValidasi });

  const { kode, nama, kategori, jumlah, satuan, harga, kondisi } = req.body;
  try {
    const [result] = await pool.execute(
      `UPDATE barang
       SET kode=?, nama=?, kategori=?, jumlah=?, satuan=?, harga=?, kondisi=?
       WHERE id=?`,
      [kode.trim(), nama.trim(), kategori, Number(jumlah), satuan, Number(harga), kondisi, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Barang tidak ditemukan." });
    }
    res.json({ message: "Data barang berhasil diperbarui." });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Kode barang sudah digunakan." });
    }
    console.error(error);
    res.status(500).json({ message: "Gagal memperbarui barang." });
  }
});

// DELETE: menghapus barang
app.delete("/api/barang/:id", async (req, res) => {
  try {
    const [result] = await pool.execute(
      "DELETE FROM barang WHERE id = ?",
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Barang tidak ditemukan." });
    }
    res.json({ message: "Barang berhasil dihapus." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menghapus barang." });
  }
});

startServer();
