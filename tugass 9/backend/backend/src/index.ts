import { Hono } from 'hono'

const app = new Hono()

// Tipe data barang inventaris laboratorium
interface Inventaris {
  id: number
  nama: string
  kategori: 'komputer' | 'proyektor' | 'switch' | 'router'
  kode: string
  jumlah: number
  kondisi: 'baik' | 'perlu perbaikan' | 'rusak'
  lokasi: string
}

// Koleksi data awal inventaris laboratorium
let inventarisLab: Inventaris[] = [
  {
    id: 1,
    nama: 'PC Desktop Lab RPL 01',
    kategori: 'komputer',
    kode: 'INV-KMP-001',
    jumlah: 1,
    kondisi: 'baik',
    lokasi: 'Lab Komputer 1',
  },
  {
    id: 2,
    nama: 'Epson EB-X41',
    kategori: 'proyektor',
    kode: 'INV-PRJ-002',
    jumlah: 1,
    kondisi: 'baik',
    lokasi: 'Lab Komputer 1',
  },
  {
    id: 3,
    nama: 'TP-Link TL-SG1024D 24-Port',
    kategori: 'switch',
    kode: 'INV-SWT-003',
    jumlah: 2,
    kondisi: 'baik',
    lokasi: 'Rak Jaringan Utama',
  },
  {
    id: 4,
    nama: 'MikroTik RB750Gr3 Hex',
    kategori: 'router',
    kode: 'INV-RTR-004',
    jumlah: 1,
    kondisi: 'perlu perbaikan',
    lokasi: 'Rak Jaringan Utama',
  },
]

// Endpoint informasi awal API
app.get('/', (c) => {
  return c.json({
    service: 'API Inventaris Laboratorium',
    runtime: 'Cloudflare Workers + Hono',
    endpoints: [
      'GET /api/inventaris',
      'GET /api/inventaris/:id',
      'POST /api/inventaris',
    ],
  })
})

// 1. GET /api/inventaris -> Daftar semua barang inventaris
app.get('/api/inventaris', (c) => {
  return c.json({
    success: true,
    total: inventarisLab.length,
    data: inventarisLab,
  })
})

// 2. GET /api/inventaris/:id -> Detail satu barang berdasarkan ID
app.get('/api/inventaris/:id', (c) => {
  const id = Number(c.req.param('id'))

  if (Number.isNaN(id)) {
    return c.json(
      {
        success: false,
        message: 'ID harus berupa angka yang valid',
      },
      400
    )
  }

  const item = inventarisLab.find((data) => data.id === id)

  if (!item) {
    return c.json(
      {
        success: false,
        message: `Barang inventaris dengan ID ${id} tidak ditemukan`,
      },
      404
    )
  }

  return c.json({
    success: true,
    data: item,
  })
})

// 3. POST /api/inventaris -> Tambah barang inventaris baru
app.post('/api/inventaris', async (c) => {
  const body = await c.req.json<{
    nama?: string
    kategori?: 'komputer' | 'proyektor' | 'switch' | 'router'
    kode?: string
    jumlah?: number
    kondisi?: 'baik' | 'perlu perbaikan' | 'rusak'
    lokasi?: string
  }>()

  if (!body.nama || !body.kategori || !body.kode) {
    return c.json(
      {
        success: false,
        message: 'Field nama, kategori, dan kode wajib diisi',
      },
      400
    )
  }

  const nextId =
    inventarisLab.length > 0
      ? Math.max(...inventarisLab.map((item) => item.id)) + 1
      : 1

  const newItem: Inventaris = {
    id: nextId,
    nama: body.nama,
    kategori: body.kategori,
    kode: body.kode,
    jumlah: Number(body.jumlah) || 1,
    kondisi: body.kondisi || 'baik',
    lokasi: body.lokasi || 'Gudang Lab',
  }

  inventarisLab.push(newItem)

  return c.json(
    {
      success: true,
      message: 'Barang inventaris berhasil ditambahkan',
      data: newItem,
    },
    201
  )
})

// Penanganan error terpusat dasar untuk Cloudflare Workers
app.onError((err, c) => {
  console.error('Unhandled error:', err)
  return c.json(
    {
      success: false,
      message: 'Terjadi kesalahan pada server',
    },
    500
  )
})

export default app