/* =====================================================
   FILE   : js/config.js
   FUNGSI : Data utama toko. Ganti isinya sesuai toko Anda.
   ===================================================== */

const KONFIG = {
  // [GANTI] Nama toko (tampil di header, footer, dan pesan WhatsApp)
  namaToko: "Pena Biru ATK",

  // [GANTI] Kalimat singkat di bawah judul banner
  tagline: "Buku, pulpen, kertas, dan perlengkapan kantor dalam satu toko.",

  // [GANTI] Nomor WhatsApp penerima pesanan.
  // Format: awali 62 (tanpa 0 dan tanpa +). Contoh 0812-3456-7890 -> 6281234567890
  whatsapp: "6281234567890",

  // [GANTI] Info kontak di footer
  alamat: "Jl. Pasar Baru No. 12, Bengkulu",
  jamBuka: "Buka setiap hari, 08.00 - 20.00 WIB",
  email: "halo@penabiru.id",

  // [GANTI] Simbol mata uang (biarkan jika Rupiah)
  mataUang: "Rp",

  /* ---------- PENGATURAN SUPABASE (database & login) ---------- */

  // [GANTI JIKA PERLU] Alamat project Supabase (tanpa /rest/v1/)
  supabaseUrl: "https://bfwphvhtxrenebioqqka.supabase.co",

  // [GANTI JIKA PERLU] Publishable key (aman ditaruh di website).
  // JANGAN PERNAH menaruh "secret key" / "service_role" di sini.
  supabaseKey: "sb_publishable_cKbK1BVlITUOrW9-09iP7A_9NoQvruH",

  // [GANTI] true  = pembeli harus login dulu sebelum bisa memesan
  //         false = pembeli boleh memesan tanpa login
  wajibLogin: true
};
