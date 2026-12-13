/* =====================================================
   FILE   : js/auth.js
   FUNGSI : Daftar, masuk (login), dan keluar (logout)
            memakai Supabase Auth (email + kata sandi).
   DAFTAR BAGIAN:
     1. KONEKSI SUPABASE
     2. ELEMEN HTML
     3. STATE
     4. FUNGSI BANTU (terjemah pesan error)
     5. TAMPILAN POPUP (buka, tutup, ganti tab)
     6. PROSES DAFTAR / MASUK / KELUAR
     7. PANTAU STATUS LOGIN
     8. EVENT
   Catatan: URL & key diatur di js/config.js, bukan di sini.
   ===================================================== */


/* =====================================================
   1. KONEKSI SUPABASE
   ===================================================== */
let supabaseKlien = null;

if (window.supabase && KONFIG.supabaseUrl && KONFIG.supabaseKey) {
  supabaseKlien = window.supabase.createClient(KONFIG.supabaseUrl, KONFIG.supabaseKey);
} else {
  console.error("Supabase belum siap. Pastikan komputer terhubung internet dan config.js sudah diisi.");
}


/* =====================================================
   2. ELEMEN HTML
   ===================================================== */
const elAuth = {
  tombolMasuk:   document.getElementById("tombolMasuk"),
  tombolKeluar:  document.getElementById("tombolKeluar"),
  infoPengguna:  document.getElementById("infoPengguna"),

  modal:         document.getElementById("modalAuth"),
  tutup:         document.getElementById("tutupAuth"),
  judul:         document.getElementById("judulAuth"),
  tabMasuk:      document.getElementById("tabMasuk"),
  tabDaftar:     document.getElementById("tabDaftar"),

  form:          document.getElementById("formAuth"),
  email:         document.getElementById("authEmail"),
  password:      document.getElementById("authPassword"),
  password2:     document.getElementById("authPassword2"),
  labelPassword2: document.getElementById("labelPassword2"),
  galat:         document.getElementById("authGalat"),
  info:          document.getElementById("authInfo"),
  kirim:         document.getElementById("authKirim")
};


/* =====================================================
   3. STATE
   ===================================================== */
let penggunaAktif = null;      // data user yang sedang login (null = belum login)
let modeAuth = "masuk";        // "masuk" atau "daftar"


/* =====================================================
   4. FUNGSI BANTU
   ===================================================== */

/* Ubah pesan error Supabase ke bahasa Indonesia */
function terjemahkanError(pesan) {
  const teks = (pesan || "").toLowerCase();

  if (teks.includes("invalid login credentials")) return "Email atau kata sandi salah.";
  if (teks.includes("email not confirmed"))       return "Email belum dikonfirmasi. Cek kotak masuk email Anda.";
  if (teks.includes("already registered"))        return "Email ini sudah terdaftar. Silakan masuk.";
  if (teks.includes("password should be"))        return "Kata sandi minimal 6 karakter.";
  if (teks.includes("valid email") || teks.includes("invalid email")) return "Format email tidak valid.";
  if (teks.includes("rate limit") || teks.includes("too many"))       return "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.";
  if (teks.includes("failed to fetch") || teks.includes("network"))   return "Tidak bisa terhubung ke server. Periksa koneksi internet.";

  return "Terjadi kesalahan: " + pesan;
}

function tampilkanGalat(pesan) {
  elAuth.galat.textContent = pesan;
  elAuth.galat.hidden = false;
  elAuth.info.hidden = true;
}

function tampilkanInfo(pesan) {
  elAuth.info.textContent = pesan;
  elAuth.info.hidden = false;
  elAuth.galat.hidden = true;
}

function bersihkanPesan() {
  elAuth.galat.hidden = true;
  elAuth.info.hidden = true;
}

function aturTombolKirim(sedangProses) {
  elAuth.kirim.disabled = sedangProses;
  if (sedangProses) {
    elAuth.kirim.textContent = "Memproses...";
  } else {
    elAuth.kirim.textContent = modeAuth === "masuk" ? "Masuk" : "Buat akun";
  }
}


/* =====================================================
   5. TAMPILAN POPUP
   ===================================================== */

/* Ganti tab antara "masuk" dan "daftar" */
function ubahModeAuth(mode) {
  modeAuth = mode;
  const masuk = mode === "masuk";

  elAuth.tabMasuk.classList.toggle("aktif", masuk);
  elAuth.tabDaftar.classList.toggle("aktif", !masuk);
  elAuth.tabMasuk.setAttribute("aria-selected", masuk);
  elAuth.tabDaftar.setAttribute("aria-selected", !masuk);

  elAuth.judul.textContent = masuk ? "Masuk ke akun" : "Buat akun baru";
  elAuth.labelPassword2.hidden = masuk;
  elAuth.password.setAttribute("autocomplete", masuk ? "current-password" : "new-password");

  bersihkanPesan();
  aturTombolKirim(false);
}

/* Buka popup (dipanggil juga dari script.js) */
function bukaModalAuth(mode) {
  ubahModeAuth(mode || "masuk");
  elAuth.modal.hidden = false;
  elAuth.email.focus();
}

function tutupModalAuth() {
  elAuth.modal.hidden = true;
  elAuth.form.reset();
  bersihkanPesan();
}


/* =====================================================
   6. PROSES DAFTAR / MASUK / KELUAR
   ===================================================== */
async function prosesFormAuth(event) {
  event.preventDefault();
  bersihkanPesan();

  if (!supabaseKlien) {
    tampilkanGalat("Layanan login belum siap. Periksa koneksi internet lalu muat ulang halaman.");
    return;
  }

  const email = elAuth.email.value.trim();
  const password = elAuth.password.value;

  // Validasi sederhana
  if (!email || !password) {
    tampilkanGalat("Isi email dan kata sandi.");
    return;
  }
  if (password.length < 6) {
    tampilkanGalat("Kata sandi minimal 6 karakter.");
    return;
  }
  if (modeAuth === "daftar" && password !== elAuth.password2.value) {
    tampilkanGalat("Kata sandi dan ulangi kata sandi tidak sama.");
    return;
  }

  aturTombolKirim(true);

  try {
    if (modeAuth === "masuk") {
      await masuk(email, password);
    } else {
      await daftar(email, password);
    }
  } catch (err) {
    tampilkanGalat(terjemahkanError(err.message));
  }

  aturTombolKirim(false);
}

/* MASUK */
async function masuk(email, password) {
  const { error } = await supabaseKlien.auth.signInWithPassword({ email: email, password: password });
  if (error) throw error;

  tutupModalAuth();
  tampilkanToast("Berhasil masuk");
}

/* DAFTAR */
async function daftar(email, password) {
  const { data, error } = await supabaseKlien.auth.signUp({ email: email, password: password });
  if (error) throw error;

  // Jika email sudah terdaftar & konfirmasi email aktif, Supabase mengembalikan user tanpa identities
  if (data.user && data.user.identities && data.user.identities.length === 0) {
    throw new Error("User already registered");
  }

  if (data.session) {
    // Konfirmasi email dimatikan: langsung masuk
    tutupModalAuth();
    tampilkanToast("Akun dibuat, selamat datang");
  } else {
    // Konfirmasi email aktif: pengguna harus klik link di email
    elAuth.form.reset();
    tampilkanInfo("Akun dibuat. Kami mengirim link konfirmasi ke email Anda. Klik link tersebut, lalu masuk.");
  }
}

/* KELUAR */
async function keluar() {
  if (!supabaseKlien) return;
  const { error } = await supabaseKlien.auth.signOut();
  if (error) {
    tampilkanToast("Gagal keluar: " + terjemahkanError(error.message));
    return;
  }
  tampilkanToast("Anda sudah keluar");
}


/* =====================================================
   7. PANTAU STATUS LOGIN
   ===================================================== */

/* Ubah tampilan header sesuai status login */
function perbaruiTampilanAkun() {
  const login = !!penggunaAktif;

  elAuth.tombolMasuk.hidden = login;
  elAuth.tombolKeluar.hidden = !login;
  elAuth.infoPengguna.hidden = !login;
  elAuth.infoPengguna.textContent = login ? penggunaAktif.email : "";
}

if (supabaseKlien) {
  // Cek apakah sebelumnya sudah login (sesi tersimpan di browser)
  supabaseKlien.auth.getSession().then(function (hasil) {
    penggunaAktif = hasil.data.session ? hasil.data.session.user : null;
    perbaruiTampilanAkun();
  });

  // Dipanggil otomatis setiap kali login / logout / sesi diperbarui
  supabaseKlien.auth.onAuthStateChange(function (event, sesi) {
    penggunaAktif = sesi ? sesi.user : null;
    perbaruiTampilanAkun();
  });
}


/* =====================================================
   8. EVENT
   ===================================================== */
elAuth.tombolMasuk.addEventListener("click", function () { bukaModalAuth("masuk"); });
elAuth.tombolKeluar.addEventListener("click", keluar);
elAuth.tutup.addEventListener("click", tutupModalAuth);
elAuth.tabMasuk.addEventListener("click", function () { ubahModeAuth("masuk"); });
elAuth.tabDaftar.addEventListener("click", function () { ubahModeAuth("daftar"); });
elAuth.form.addEventListener("submit", prosesFormAuth);

// Klik area gelap di luar kotak = tutup
elAuth.modal.addEventListener("click", function (e) {
  if (e.target === elAuth.modal) tutupModalAuth();
});

// Tombol Esc = tutup
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && !elAuth.modal.hidden) tutupModalAuth();
});
