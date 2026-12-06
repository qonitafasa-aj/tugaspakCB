const API = "/api/barang";
const el = (id) => document.getElementById(id);

let toastTimer;

function tampilkanPesan(pesan) {
  const toast = el("toast");
  toast.textContent = pesan;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 2800);
}

function rupiah(nilai) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", maximumFractionDigits: 0
  }).format(Number(nilai || 0));
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "Terjadi kesalahan.");
  return result;
}

async function muatData() {
  const [sort, order] = el("sortSelect").value.split("-");
  const search = el("searchInput").value.trim();
  const params = new URLSearchParams({ search, sort, order });

  try {
    const result = await request(`${API}?${params.toString()}`);
    tampilkanRingkasan(result.summary);
    tampilkanTabel(result.data);
    el("jumlahTampil").textContent = `Menampilkan ${result.data.length} barang`;
  } catch (error) {
    el("barangTable").innerHTML =
      `<tr><td colspan="7" class="empty-state">${escapeHTML(error.message)} Pastikan server dan MySQL aktif.</td></tr>`;
    tampilkanPesan(error.message);
  }
}

function tampilkanRingkasan(data) {
  el("jenisBarang").textContent = Number(data.jenis_barang).toLocaleString("id-ID");
  el("totalStok").textContent = Number(data.total_stok).toLocaleString("id-ID");
  el("nilaiStok").textContent = rupiah(data.nilai_stok);
  el("stokMenipis").textContent = Number(data.stok_menipis).toLocaleString("id-ID");
}

function tampilkanTabel(data) {
  const tbody = el("barangTable");
  if (!data.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Data barang tidak ditemukan.</td></tr>';
    return;
  }

  tbody.innerHTML = data.map((barang) => {
    const kondisiClass = barang.kondisi === "Baik" ? "badge-good"
      : barang.kondisi === "Rusak" ? "badge-bad" : "badge-expired";
    const stokClass = Number(barang.jumlah) <= 10 ? "stock-low" : "";
    return `
      <tr>
        <td>${escapeHTML(barang.kode)}</td>
        <td>${escapeHTML(barang.nama)}</td>
        <td>${escapeHTML(barang.kategori)}</td>
        <td class="${stokClass}">${Number(barang.jumlah).toLocaleString("id-ID")} ${escapeHTML(barang.satuan)}</td>
        <td>${rupiah(barang.harga)}</td>
        <td><span class="badge ${kondisiClass}">${escapeHTML(barang.kondisi)}</span></td>
        <td>
          <button class="action-btn edit-action" data-action="edit" data-id="${barang.id}" title="Edit">✎</button>
          <button class="action-btn delete-action" data-action="delete" data-id="${barang.id}" title="Hapus">⌫</button>
        </td>
      </tr>`;
  }).join("");
}

function bukaModal(barang = null) {
  el("barangForm").reset();
  el("barangId").value = barang ? barang.id : "";
  el("modalTitle").textContent = barang ? "Edit Barang" : "Tambah Barang";
  el("simpanBtn").textContent = barang ? "Simpan Perubahan" : "Simpan Barang";

  if (barang) {
    el("kode").value = barang.kode;
    el("nama").value = barang.nama;
    el("kategori").value = barang.kategori;
    el("jumlah").value = barang.jumlah;
    el("satuan").value = barang.satuan;
    el("harga").value = barang.harga;
    el("kondisi").value = barang.kondisi;
  }
  el("modal").classList.remove("hidden");
  el("kode").focus();
}

function tutupModal() {
  el("modal").classList.add("hidden");
}

function ambilForm() {
  return {
    kode: el("kode").value.trim(),
    nama: el("nama").value.trim(),
    kategori: el("kategori").value,
    jumlah: Number(el("jumlah").value),
    satuan: el("satuan").value,
    harga: Number(el("harga").value),
    kondisi: el("kondisi").value
  };
}

el("barangForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = el("barangId").value;
  const url = id ? `${API}/${id}` : API;
  const method = id ? "PUT" : "POST";

  try {
    const result = await request(url, {
      method,
      body: JSON.stringify(ambilForm())
    });
    tutupModal();
    await muatData();
    tampilkanPesan(result.message);
  } catch (error) {
    tampilkanPesan(error.message);
  }
});

el("barangTable").addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.action;

  try {
    if (action === "edit") {
      const search = el("searchInput").value.trim();
      const [sort, order] = el("sortSelect").value.split("-");
      const result = await request(`${API}?${new URLSearchParams({search, sort, order})}`);
      const barang = result.data.find((item) => String(item.id) === String(id));
      if (!barang) {
        await muatData();
        tampilkanPesan("Data tidak ditemukan. Muat ulang daftar barang.");
        return;
      }
      bukaModal(barang);
    } else if (action === "delete") {
      const yakin = confirm("Yakin ingin menghapus barang ini?");
      if (!yakin) return;
      const result = await request(`${API}/${id}`, { method: "DELETE" });
      await muatData();
      tampilkanPesan(result.message);
    }
  } catch (error) {
    tampilkanPesan(error.message);
  }
});

el("tambahBtn").addEventListener("click", () => bukaModal());
el("closeModal").addEventListener("click", tutupModal);
el("batalBtn").addEventListener("click", tutupModal);
el("refreshBtn").addEventListener("click", muatData);
el("sortSelect").addEventListener("change", muatData);

let searchTimer;
el("searchInput").addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(muatData, 250);
});

el("modal").addEventListener("click", (event) => {
  if (event.target === el("modal")) tutupModal();
});

el("today").textContent = new Intl.DateTimeFormat("id-ID", {
  weekday: "long", day: "numeric", month: "long", year: "numeric"
}).format(new Date());

muatData();
