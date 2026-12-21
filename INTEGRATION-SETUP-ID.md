# KORSH Magazine — website terpisah, Studio tetap satu

## Arsitektur yang benar
- Repository GitHub KORSH utama tetap seperti semula.
- Buat repository GitHub BARU bernama `korsh-magazine` untuk folder ini.
- Deploy repository baru sebagai site Netlify terpisah.
- KORSH Studio utama mengelola edisi lewat mode `Magazine` yang sudah ada di kode Studio.
- Website Magazine membaca data edisi dari project Supabase yang sama dengan website utama.

## Pasang sebagai repository baru
1. Ekstrak folder `KORSH-Magazine-Website`.
2. Buat repository GitHub baru, misalnya `korsh-magazine`.
3. Upload ISI folder ini ke root repository baru. Pastikan `index.html` langsung berada di root.
4. Buka `config.js` pada repository baru.
5. Isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` dengan URL dan publishable/anon key dari project Supabase yang dipakai website utama KORSH. Key frontend ini memang public; jangan pernah gunakan service-role key.
6. Deploy repository baru dari Netlify. Build command kosong dan publish directory `.`.
7. Hubungkan subdomain sendiri, misalnya `magazine.domainkamu.com`, pada site Netlify baru.

## Hubungkan dengan Studio utama
Studio utama yang ada di ZIP referensi sudah mempunyai Editor Mode > Magazine dan `js/magazine-studio.js`. Manager tersebut memakai tabel `public.magazines`, bucket `editorial` untuk cover, serta bucket `magazines-private` untuk PDF.

1. Terapkan patch Studio yang ada di paket `KORSH-Studio-Magazine-Patch.zip` (atau folder patch pada paket gabungan) pada repository UTAMA saja.
2. Pada `studio/index.html`, ganti `https://MAGAZINE-SUBDOMAIN-ANDA` dengan URL subdomain Magazine yang benar.
3. Pastikan kedua website memakai project Supabase yang sama.
4. Jalankan migration Magazine yang disediakan pada Supabase project utama setelah melakukan backup dan memeriksa policies yang sudah ada. Jangan jalankan migration di project Supabase baru.
5. Pastikan Storage bucket `editorial` dan `magazines-private` tersedia dan policies/RLS sudah sesuai. Jangan membuat PDF private menjadi public.

## Catatan akun
Project Supabase Auth yang sama tidak otomatis membagikan browser session antar-subdomain. Pengunjung dapat login di website Magazine dengan provider yang diaktifkan di Supabase. Login Studio admin tetap berada di website utama. Jika ingin satu kali login lintas subdomain, perlu konfigurasi SSO tambahan.

## Penting
- Jangan upload folder website Magazine ke repository utama.
- Jangan menimpa repository utama dengan ZIP website Magazine.
- Jangan menaruh service-role key di `config.js`.
- Edisi yang diarsipkan tetap disimpan. Jangan menghapus object PDF dari Storage.
- Uji dulu dengan satu edisi percobaan sebelum publikasi sungguhan.
