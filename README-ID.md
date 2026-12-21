# KORSH Magazine — Website Mandiri

Ini adalah website khusus **KORSH Magazine**, bukan website utama KORSH. ZIP website utama hanya dipakai sebagai acuan struktur kode, autentikasi, dan Supabase. Desain halaman mengikuti PDF dan gambar referensi yang kamu berikan.

## Halaman
- `index.html` — beranda/daftar edisi Magazine.
- `magazine.html?id=...` — detail edisi.
- `magazine-reader.html?id=...` — pembaca PDF dengan efek buku 3D.
- `saved-magazines.html` — koleksi tersimpan.
- `profile.html` — akun.
- `auth.html` — login Google/Apple dan email-password.
- `admin.html` — Magazine Manager untuk admin.

## Ketentuan akses
- Audiens harus login untuk membaca, menyimpan, atau mengunduh.
- Pembacaan online ditutup setelah satu tahun sejak tanggal publikasi.
- PDF tetap disimpan dan tombol download tetap tersedia setelah satu tahun.
- Tidak ada penghapusan otomatis file PDF.
- Admin dapat menghapus edisi secara manual melalui Magazine Manager.

## Setup
Ikuti `TUTORIAL-ID.md` dari awal sampai akhir. Jangan pernah memasukkan Supabase service-role key ke `config.js`.

## Catatan pengujian
Paket ini perlu dihubungkan ke project Supabase milikmu dan diuji pada deployment nyata. OAuth, kebijakan database, upload, dan efek flipbook belum bisa dinyatakan live-tested sebelum kredensial dan domain kamu dikonfigurasi.
