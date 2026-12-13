/* =====================================================
   FILE   : js/produk.js
   FUNGSI : Daftar produk & kategori. Tambah / ubah / hapus di sini.

   CARA MENAMBAH PRODUK: salin satu blok { ... }, lalu ubah isinya.
   Penjelasan isi:
     id       : angka unik (tidak boleh sama dengan produk lain)
     nama     : nama produk
     kategori : harus sama persis dengan salah satu di DAFTAR_KATEGORI
     harga    : angka saja, tanpa titik (contoh 15000)
     stok     : jumlah barang tersedia (0 = habis)
     emoji    : ikon sementara jika belum punya foto
     gambar   : alamat foto, contoh "img/pulpen.jpg" (kosongkan "" jika pakai emoji)
     label    : tulisan kecil di pojok kartu, contoh "Terlaris" (kosongkan "" jika tidak perlu)
   ===================================================== */

/* [GANTI] Daftar kategori untuk tombol filter */
const DAFTAR_KATEGORI = ["Alat Tulis", "Buku & Kertas", "Perlengkapan Kantor", "Seni & Prakarya"];

/* [GANTI] Daftar produk */
const DAFTAR_PRODUK = [
  { id: 1,  nama: "Pulpen Gel Hitam 0.5 mm (isi 12)", kategori: "Alat Tulis", harga: 24000, stok: 40, emoji: "🖊️", gambar: "", label: "Terlaris" },
  { id: 2,  nama: "Pensil 2B (isi 12)",                kategori: "Alat Tulis", harga: 28000, stok: 35, emoji: "✏️", gambar: "", label: "" },
  { id: 3,  nama: "Spidol Papan Tulis Hitam",           kategori: "Alat Tulis", harga: 9000,  stok: 60, emoji: "🖍️", gambar: "", label: "" },
  { id: 4,  nama: "Stabilo Highlighter Kuning",         kategori: "Alat Tulis", harga: 8500,  stok: 50, emoji: "🖌️", gambar: "", label: "" },
  { id: 5,  nama: "Penghapus Putih Besar",              kategori: "Alat Tulis", harga: 3500,  stok: 0,  emoji: "🧽", gambar: "", label: "" },

  { id: 6,  nama: "Buku Tulis 38 Lembar (isi 10)",      kategori: "Buku & Kertas", harga: 42000, stok: 30, emoji: "📓", gambar: "", label: "Hemat" },
  { id: 7,  nama: "Kertas HVS A4 70 gsm (1 rim)",       kategori: "Buku & Kertas", harga: 52000, stok: 25, emoji: "📄", gambar: "", label: "Terlaris" },
  { id: 8,  nama: "Sticky Notes Warna-warni",           kategori: "Buku & Kertas", harga: 12000, stok: 45, emoji: "🗒️", gambar: "", label: "" },
  { id: 9,  nama: "Buku Agenda Hardcover A5",           kategori: "Buku & Kertas", harga: 38000, stok: 15, emoji: "📔", gambar: "", label: "" },

  { id: 10, nama: "Stapler Kecil + Isi",                kategori: "Perlengkapan Kantor", harga: 18000, stok: 20, emoji: "📎", gambar: "", label: "" },
  { id: 11, nama: "Map Plastik Snelhecter (isi 12)",    kategori: "Perlengkapan Kantor", harga: 30000, stok: 22, emoji: "🗂️", gambar: "", label: "" },
  { id: 12, nama: "Lakban Bening 2 inci",               kategori: "Perlengkapan Kantor", harga: 11000, stok: 40, emoji: "📦", gambar: "", label: "" },
  { id: 13, nama: "Gunting Serbaguna",                  kategori: "Perlengkapan Kantor", harga: 14000, stok: 18, emoji: "✂️", gambar: "", label: "" },
  { id: 14, nama: "Kalkulator Meja 12 Digit",           kategori: "Perlengkapan Kantor", harga: 65000, stok: 10, emoji: "🧮", gambar: "", label: "" },

  { id: 15, nama: "Pensil Warna 24 Warna",              kategori: "Seni & Prakarya", harga: 35000, stok: 28, emoji: "🎨", gambar: "", label: "" },
  { id: 16, nama: "Lem Kertas Cair 60 ml",              kategori: "Seni & Prakarya", harga: 6000,  stok: 55, emoji: "🧴", gambar: "", label: "" }
];
