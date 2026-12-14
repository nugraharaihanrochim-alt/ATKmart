/* =====================================================
   FILE   : js/script.js
   FUNGSI : Logika website (tampilkan produk, filter, cari,
            keranjang belanja, dan pesan lewat WhatsApp)
   DAFTAR BAGIAN:
     1. ELEMEN HTML
     2. DATA & STATE
     3. FUNGSI BANTU (format Rupiah, toast)
     4. ISI DATA TOKO (dari config.js)
     5. TAMPILKAN KATEGORI
     6. TAMPILKAN PRODUK (filter, cari, urut)
     7. KERANJANG (tambah, ubah jumlah, hapus, simpan)
     8. BUKA / TUTUP KERANJANG
     9. PESAN LEWAT WHATSAPP
    10. EVENT (klik, ketik, kirim form)
    11. MULAI
   Catatan: biasanya file ini TIDAK perlu diubah.
   ===================================================== */


/* =====================================================
   1. ELEMEN HTML
   ===================================================== */
const el = {
  inputCari:        document.getElementById("inputCari"),
  pilihUrut:        document.getElementById("pilihUrut"),
  daftarKategori:   document.getElementById("daftarKategori"),
  gridProduk:       document.getElementById("gridProduk"),
  pesanKosong:      document.getElementById("pesanKosong"),

  tombolKeranjang:  document.getElementById("tombolKeranjang"),
  jumlahKeranjang:  document.getElementById("jumlahKeranjang"),
  panelKeranjang:   document.getElementById("panelKeranjang"),
  tutupKeranjang:   document.getElementById("tutupKeranjang"),
  tirai:            document.getElementById("tirai"),
  daftarKeranjang:  document.getElementById("daftarKeranjang"),
  keranjangKosong:  document.getElementById("keranjangKosong"),
  bawahKeranjang:   document.getElementById("bawahKeranjang"),
  totalHarga:       document.getElementById("totalHarga"),
  kosongkan:        document.getElementById("kosongkanKeranjang"),

  formPesan:        document.getElementById("formPesan"),
  inputNama:        document.getElementById("inputNama"),
  inputAlamat:      document.getElementById("inputAlamat"),
  pesanGalat:       document.getElementById("pesanGalat"),

  toast:            document.getElementById("toast"),
  linkGrosir:       document.getElementById("linkGrosir")
};


/* =====================================================
   2. DATA & STATE
   ===================================================== */
const KUNCI_SIMPAN = "keranjang-toko-atk";   // nama penyimpanan di browser

let kategoriAktif = "Semua";                 // kategori yang sedang dipilih
let keranjang = muatKeranjang();             // isi: [{ id, jumlah }]


/* =====================================================
   3. FUNGSI BANTU
   ===================================================== */

/* Ubah angka jadi format Rupiah, contoh 15000 -> Rp15.000 */
function formatRupiah(angka) {
  return KONFIG.mataUang + angka.toLocaleString("id-ID");
}

/* Cari produk berdasarkan id */
function cariProduk(id) {
  return DAFTAR_PRODUK.find(function (p) { return p.id === id; });
}

/* Notifikasi kecil di bawah layar */
let timerToast;
function tampilkanToast(pesan) {
  el.toast.textContent = pesan;
  el.toast.classList.add("tampil");
  clearTimeout(timerToast);
  timerToast = setTimeout(function () { el.toast.classList.remove("tampil"); }, 2200);
}

/* Cegah karakter berbahaya saat menampilkan teks */
function aman(teks) {
  const div = document.createElement("div");
  div.textContent = teks;
  return div.innerHTML;
}

/* Tampilan gambar produk: foto jika ada, emoji jika tidak */
function htmlGambar(produk) {
  if (produk.gambar) {
    return '<img src="' + aman(produk.gambar) + '" alt="' + aman(produk.nama) + '" loading="lazy">';
  }
  return '<span role="img" aria-label="' + aman(produk.nama) + '">' + produk.emoji + "</span>";
}


/* =====================================================
   4. ISI DATA TOKO (dari config.js)
   ===================================================== */
function isiDataToko() {
  document.querySelectorAll("[data-konfig]").forEach(function (node) {
    const kunci = node.getAttribute("data-konfig");
    if (KONFIG[kunci]) node.textContent = KONFIG[kunci];
  });

  document.title = KONFIG.namaToko + " - Toko Alat Tulis Kantor";
  document.getElementById("tahun").textContent = new Date().getFullYear();

  const sapaan = "Halo " + KONFIG.namaToko + ", saya ingin tanya harga grosir.";
  el.linkGrosir.href = "https://wa.me/" + KONFIG.whatsapp + "?text=" + encodeURIComponent(sapaan);
}


/* =====================================================
   5. TAMPILKAN KATEGORI
   ===================================================== */
function tampilkanKategori() {
  const semua = ["Semua"].concat(DAFTAR_KATEGORI);

  el.daftarKategori.innerHTML = semua.map(function (nama) {
    const aktif = nama === kategoriAktif ? " aktif" : "";
    return '<button type="button" class="' + aktif.trim() + '" data-kategori="' + aman(nama) + '"' +
           ' aria-pressed="' + (nama === kategoriAktif) + '">' + aman(nama) + "</button>";
  }).join("");
}


/* =====================================================
   6. TAMPILKAN PRODUK (filter, cari, urut)
   ===================================================== */
function tampilkanProduk() {
  const kataKunci = el.inputCari.value.trim().toLowerCase();
  const urutan = el.pilihUrut.value;

  // Filter berdasarkan kategori & kata kunci
  let hasil = DAFTAR_PRODUK.filter(function (p) {
    const cocokKategori = kategoriAktif === "Semua" || p.kategori === kategoriAktif;
    const cocokKata = p.nama.toLowerCase().includes(kataKunci);
    return cocokKategori && cocokKata;
  });

  // Urutkan
  if (urutan === "murah") hasil.sort(function (a, b) { return a.harga - b.harga; });
  if (urutan === "mahal") hasil.sort(function (a, b) { return b.harga - a.harga; });
  if (urutan === "nama")  hasil.sort(function (a, b) { return a.nama.localeCompare(b.nama, "id"); });

  // Buat kartu produk
  el.gridProduk.innerHTML = hasil.map(function (p) {
    const habis = p.stok <= 0;
    return '' +
      '<article class="kartu">' +
        '<div class="kartu__gambar">' + htmlGambar(p) +
          (p.label ? '<span class="kartu__label">' + aman(p.label) + "</span>" : "") +
        "</div>" +
        '<div class="kartu__isi">' +
          '<span class="kartu__kategori">' + aman(p.kategori) + "</span>" +
          '<h3 class="kartu__nama">' + aman(p.nama) + "</h3>" +
          '<span class="kartu__harga">' + formatRupiah(p.harga) + "</span>" +
          '<span class="kartu__stok">' + (habis ? "Stok habis" : "Stok " + p.stok) + "</span>" +
          '<button type="button" class="kartu__tombol" data-tambah="' + p.id + '"' + (habis ? " disabled" : "") + ">" +
            (habis ? "Stok habis" : "Tambah ke keranjang") +
          "</button>" +
        "</div>" +
      "</article>";
  }).join("");

  el.pesanKosong.hidden = hasil.length > 0;
}


/* =====================================================
   7. KERANJANG
   ===================================================== */

/* Baca keranjang dari penyimpanan browser */
function muatKeranjang() {
  try {
    const data = JSON.parse(localStorage.getItem(KUNCI_SIMPAN));
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

/* Simpan keranjang ke browser (agar tidak hilang saat halaman dimuat ulang) */
function simpanKeranjang() {
  try {
    localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(keranjang));
  } catch (e) { /* abaikan jika penyimpanan tidak tersedia */ }
}

/* Tambah produk ke keranjang */
function tambahKeKeranjang(id) {
  const produk = cariProduk(id);
  if (!produk || produk.stok <= 0) return;

  const item = keranjang.find(function (i) { return i.id === id; });
  if (item) {
    if (item.jumlah >= produk.stok) {
      tampilkanToast("Stok " + produk.nama + " hanya " + produk.stok);
      return;
    }
    item.jumlah += 1;
  } else {
    keranjang.push({ id: id, jumlah: 1 });
  }

  perbaruiKeranjang();
  tampilkanToast("Ditambahkan: " + produk.nama);
}

/* Ubah jumlah (+1 atau -1) */
function ubahJumlah(id, perubahan) {
  const item = keranjang.find(function (i) { return i.id === id; });
  const produk = cariProduk(id);
  if (!item || !produk) return;

  const baru = item.jumlah + perubahan;
  if (baru > produk.stok) {
    tampilkanToast("Stok " + produk.nama + " hanya " + produk.stok);
    return;
  }
  if (baru <= 0) {
    hapusItem(id);
    return;
  }
  item.jumlah = baru;
  perbaruiKeranjang();
}

/* Hapus satu barang */
function hapusItem(id) {
  keranjang = keranjang.filter(function (i) { return i.id !== id; });
  perbaruiKeranjang();
}

/* Kosongkan semua */
function kosongkanKeranjang() {
  keranjang = [];
  perbaruiKeranjang();
}

/* Hitung total harga */
function hitungTotal() {
  return keranjang.reduce(function (total, item) {
    const produk = cariProduk(item.id);
    return total + (produk ? produk.harga * item.jumlah : 0);
  }, 0);
}

/* Perbarui tampilan keranjang (daftar, badge, total) */
function perbaruiKeranjang() {
  // Buang barang yang sudah tidak ada di data produk
  keranjang = keranjang.filter(function (i) { return cariProduk(i.id); });
  simpanKeranjang();

  const jumlahTotal = keranjang.reduce(function (n, i) { return n + i.jumlah; }, 0);
  el.jumlahKeranjang.textContent = jumlahTotal;

  const kosong = keranjang.length === 0;
  el.keranjangKosong.hidden = !kosong;
  el.bawahKeranjang.hidden = kosong;
  el.daftarKeranjang.hidden = kosong;

  el.daftarKeranjang.innerHTML = keranjang.map(function (item) {
    const p = cariProduk(item.id);
    return '' +
      '<li class="item">' +
        '<div class="item__ikon">' + htmlGambar(p) + "</div>" +
        "<div>" +
          '<div class="item__nama">' + aman(p.nama) + "</div>" +
          '<div class="item__harga">' + formatRupiah(p.harga) + "</div>" +
          '<div class="item__jumlah">' +
            '<button type="button" data-kurang="' + p.id + '" aria-label="Kurangi jumlah">-</button>' +
            "<span>" + item.jumlah + "</span>" +
            '<button type="button" data-lebih="' + p.id + '" aria-label="Tambah jumlah">+</button>' +
          "</div>" +
        "</div>" +
        '<button type="button" class="item__hapus" data-hapus="' + p.id + '">Hapus</button>' +
      "</li>";
  }).join("");

  el.totalHarga.textContent = formatRupiah(hitungTotal());
}


/* =====================================================
   8. BUKA / TUTUP KERANJANG
   ===================================================== */
function bukaKeranjang() {
  el.panelKeranjang.classList.add("terbuka");
  el.panelKeranjang.setAttribute("aria-hidden", "false");
  el.tirai.hidden = false;
  el.tutupKeranjang.focus();
}

function tutupKeranjang() {
  el.panelKeranjang.classList.remove("terbuka");
  el.panelKeranjang.setAttribute("aria-hidden", "true");
  el.tirai.hidden = true;
  el.tombolKeranjang.focus();
}


/* =====================================================
   9. PESAN LEWAT WHATSAPP
   ===================================================== */
function buatPesanWhatsApp(nama, alamat) {
  const baris = ["Halo " + KONFIG.namaToko + ", saya ingin memesan:", ""];

  keranjang.forEach(function (item, urutan) {
    const p = cariProduk(item.id);
    baris.push((urutan + 1) + ". " + p.nama + " x" + item.jumlah + " = " + formatRupiah(p.harga * item.jumlah));
  });

  baris.push("");
  baris.push("Total: " + formatRupiah(hitungTotal()));
  baris.push("");
  baris.push("Nama: " + nama);
  if (penggunaAktif) baris.push("Email akun: " + penggunaAktif.email);
  baris.push("Alamat: " + alamat);

  return baris.join("\n");
}

/* Buat id unik untuk pesanan (cadangan jika browser tidak mendukung randomUUID) */
function buatIdPesanan() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = Math.random() * 16 | 0;
    return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

/* Simpan pesanan ke Supabase (tabel pesanan + item_pesanan).
   Mengembalikan true jika berhasil, false jika gagal. */
async function simpanPesananKeDatabase(nama, alamat) {
  if (!supabaseKlien) return false;

  const idPesanan = buatIdPesanan();

  // 1) Simpan data pesanan
  const hasilPesanan = await supabaseKlien.from("pesanan").insert({
    id: idPesanan,
    email: penggunaAktif ? penggunaAktif.email : null,
    nama_pemesan: nama,
    alamat: alamat,
    total: hitungTotal()
  });
  if (hasilPesanan.error) {
    console.error("Gagal menyimpan pesanan:", hasilPesanan.error);
    return false;
  }

  // 2) Simpan barang-barang di dalam pesanan
  const daftarItem = keranjang.map(function (item) {
    const p = cariProduk(item.id);
    return {
      pesanan_id: idPesanan,
      produk_id: p.id,
      nama_barang: p.nama,
      harga: p.harga,
      jumlah: item.jumlah
    };
  });
  const hasilItem = await supabaseKlien.from("item_pesanan").insert(daftarItem);
  if (hasilItem.error) {
    console.error("Gagal menyimpan item pesanan:", hasilItem.error);
    return false;
  }

  return true;
}

async function kirimPesanan(event) {
  event.preventDefault();

  // Jika toko mewajibkan login (lihat config.js), minta pembeli masuk dulu
  if (KONFIG.wajibLogin && !penggunaAktif) {
    tutupKeranjang();
    bukaModalAuth("masuk");
    tampilkanToast("Silakan masuk dulu untuk memesan");
    return;
  }

  const nama = el.inputNama.value.trim();
  const alamat = el.inputAlamat.value.trim();

  if (!nama || !alamat) {
    el.pesanGalat.hidden = false;
    return;
  }
  el.pesanGalat.hidden = true;

  const tombolKirim = el.formPesan.querySelector('button[type="submit"]');
  tombolKirim.disabled = true;
  tombolKirim.textContent = "Menyimpan pesanan...";

  // Buka tab WhatsApp lebih dulu agar tidak diblokir browser
  const jendelaWA = window.open("", "_blank");

  // Siapkan link WhatsApp SEBELUM keranjang dikosongkan
  const url = "https://wa.me/" + KONFIG.whatsapp + "?text=" + encodeURIComponent(buatPesanWhatsApp(nama, alamat));

  // Simpan ke database Supabase
  const tersimpan = await simpanPesananKeDatabase(nama, alamat);

  // Arahkan ke WhatsApp (tetap jalan walau database gagal, supaya pesanan tidak hilang)
  if (jendelaWA) {
    jendelaWA.location.href = url;
  } else {
    window.location.href = url;
  }

  if (tersimpan) {
    kosongkanKeranjang();
    el.formPesan.reset();
    tutupKeranjang();
    tampilkanToast("Pesanan tersimpan dan dikirim ke WhatsApp");
  } else {
    tampilkanToast("Pesanan dikirim ke WhatsApp, tetapi belum tersimpan di database");
  }

  tombolKirim.disabled = false;
  tombolKirim.textContent = "Pesan lewat WhatsApp";
}


/* =====================================================
   10. EVENT (klik, ketik, kirim form)
   ===================================================== */

/* Klik filter kategori */
el.daftarKategori.addEventListener("click", function (e) {
  const tombol = e.target.closest("[data-kategori]");
  if (!tombol) return;
  kategoriAktif = tombol.getAttribute("data-kategori");
  tampilkanKategori();
  tampilkanProduk();
});

/* Klik tombol "Tambah ke keranjang" */
el.gridProduk.addEventListener("click", function (e) {
  const tombol = e.target.closest("[data-tambah]");
  if (tombol) tambahKeKeranjang(Number(tombol.getAttribute("data-tambah")));
});

/* Klik tombol di dalam keranjang (+, -, hapus) */
el.daftarKeranjang.addEventListener("click", function (e) {
  const tLebih = e.target.closest("[data-lebih]");
  const tKurang = e.target.closest("[data-kurang]");
  const tHapus = e.target.closest("[data-hapus]");

  if (tLebih)  ubahJumlah(Number(tLebih.getAttribute("data-lebih")), 1);
  if (tKurang) ubahJumlah(Number(tKurang.getAttribute("data-kurang")), -1);
  if (tHapus)  hapusItem(Number(tHapus.getAttribute("data-hapus")));
});

/* Cari & urutkan */
el.inputCari.addEventListener("input", tampilkanProduk);
el.pilihUrut.addEventListener("change", tampilkanProduk);

/* Buka / tutup keranjang */
el.tombolKeranjang.addEventListener("click", bukaKeranjang);
el.tutupKeranjang.addEventListener("click", tutupKeranjang);
el.tirai.addEventListener("click", tutupKeranjang);
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && el.panelKeranjang.classList.contains("terbuka")) tutupKeranjang();
});

/* Kosongkan & kirim pesanan */
el.kosongkan.addEventListener("click", kosongkanKeranjang);
el.formPesan.addEventListener("submit", kirimPesanan);


/* =====================================================
   11. MULAI (dijalankan saat halaman dibuka)
   ===================================================== */
isiDataToko();
tampilkanKategori();
tampilkanProduk();
perbaruiKeranjang();
