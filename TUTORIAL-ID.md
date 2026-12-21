# TUTORIAL MEMASANG KORSH MAGAZINE (HP / ANDROID)

## 1. Siapkan akun dan project
1. Siapkan akun GitHub, Netlify, dan Supabase.
2. Di Supabase, buat project baru khusus KORSH Magazine (atau gunakan project yang memang sudah kamu siapkan untuk Magazine).
3. Simpan URL project dan anon/public key dari **Project Settings → API**. Jangan bagikan `service_role` key.

## 2. Upload kode ke GitHub
1. Download ZIP KORSH Magazine lalu ekstrak di HP.
2. Buka GitHub dan buat repository baru, misalnya `korsh-magazine`.
3. Upload seluruh **isi folder** `KORSH-Magazine` ke root repository, bukan ZIP-nya sebagai satu file.
4. Pastikan `index.html`, `config.js`, `styles.css`, dan folder `js`, `assets`, serta `supabase` terlihat di halaman utama repository.

## 3. Isi konfigurasi Supabase
1. Buka `config.js` di GitHub.
2. Ganti `PASTE_YOUR_SUPABASE_PROJECT_URL_HERE` dengan Project URL.
3. Ganti `PASTE_YOUR_SUPABASE_ANON_PUBLIC_KEY_HERE` dengan anon/public key.
4. Commit perubahan. **Jangan pernah menaruh service-role key di file ini.**

## 4. Buat tabel dan bucket
1. Di Supabase buka **SQL Editor → New query**.
2. Buka file `MAGAZINE-MIGRATION.sql` dari repository, salin seluruh isinya, tempel ke SQL Editor, lalu jalankan.
3. Migration ini mengasumsikan tabel `public.magazines` yang dipakai oleh sistem admin sudah tersedia. Kalau project Supabase benar-benar baru dan tabel itu belum ada, hentikan dulu dan minta dibuatkan schema awal yang sesuai sebelum menjalankan migration.
4. Pastikan bucket `editorial` sudah ada dan public untuk gambar cover.
5. Migration membuat bucket `magazines-private` sebagai private untuk PDF.

## 5. Aktifkan login Google dan Apple
1. Supabase → **Authentication → Providers**.
2. Aktifkan Google dan masukkan Client ID/Secret dari Google Cloud.
3. Aktifkan Apple dan masukkan Service ID, Team ID, Key ID, serta private key sesuai instruksi Supabase.
4. Supabase → **Authentication → URL Configuration**. Masukkan URL website Netlify kamu ke Site URL dan Redirect URLs.
5. Jangan aktifkan Facebook; tombol Facebook memang tidak ada.

## 6. Deploy Edge Function pengaman PDF
1. Deploy folder `supabase/functions/magazine-access` sebagai Edge Function bernama `magazine-access` (bisa melalui Supabase CLI dari komputer, atau metode deploy function yang didukung dashboard).
2. Atur secrets untuk function: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY`. Ketiganya diatur di sisi server/function, bukan di `config.js`.
3. Function ini memeriksa sesi login, membuat link PDF sementara, menolak aksi baca online setelah satu tahun, tetapi tetap mengizinkan download.
4. Jangan membuat scheduler untuk menghapus PDF. File PDF harus tetap tersimpan.

## 7. Hubungkan Netlify
1. Netlify → **Add new site → Import an existing project**.
2. Hubungkan repository GitHub `korsh-magazine`.
3. Build command kosong; publish directory isi `.` (root).
4. Deploy. Buka URL Netlify yang diberikan.
5. Tambahkan URL Netlify tersebut ke Supabase Auth Redirect URLs seperti langkah 5.

## 8. Login admin dan terbitkan edisi
1. Login menggunakan akun admin `contact.korsh@gmail.com`.
2. Buka `https://alamat-situsmu/admin.html`.
3. Isi judul, subtitle, deskripsi, cover, PDF, dan tanggal publikasi.
4. Tekan **Save draft** untuk menyimpan draft atau **Publish** untuk menerbitkan.
5. PDF maksimum 50 MB pada konfigurasi bucket awal.

## 9. Tes sebagai audiens
1. Buka homepage di mode incognito / browser lain.
2. Pilih cover, buka detail, lalu tekan Read atau Download.
3. Sistem harus meminta login terlebih dahulu.
4. Setelah login, edisi yang belum berumur satu tahun dapat dibaca dan diunduh.
5. Edisi yang sudah lebih dari satu tahun tidak dapat dibaca online, tetapi PDF masih dapat diunduh setelah login.
6. Coba Saved Magazines dan menu hamburger.

## Penting
- Jangan publikasikan website sebelum uji login, upload, pembacaan, dan download selesai.
- OAuth Google/Apple perlu kredensial provider milikmu; kode saja tidak bisa mengaktifkannya otomatis.
- Jangan pernah membagikan password, anon key, atau service-role key di chat publik. Anon key boleh berada di browser; service-role key wajib rahasia di server.
- Tampilan dan flipbook harus dicek di HP setelah deployment karena ukuran layar dan performa perangkat berbeda.
