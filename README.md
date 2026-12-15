# StegoNote

Aplikasi web penyimpanan dan berbagi catatan rahasia dengan kombinasi
**Vigenère Cipher** (kriptografi klasik) dan **steganografi LSB** pada citra digital.

Nama: [Alisah]  |  NIM: [312410690]  |  Kelas: [I241A]

## Cara menjalankan
Buka `index.html` di browser (Chrome/Edge/Firefox).

## Struktur
- `index.html`      halaman utama
- `style.css`       tampilan
- `js/vigenere.js`  enkripsi dan dekripsi Vigenère
- `js/lsb.js`       teks-biner, kapasitas, sisip dan ekstrak LSB, PSNR
- `js/app.js`       penghubung antara halaman dan fungsi
- `contoh/cover.png` gambar untuk demo

## Alur
Embedding : plaintext + kunci -> Vigenère -> ciphertext -> biner + 32 bit panjang -> LSB (R,G,B) -> stego-image PNG
Ekstraksi : stego-image -> bit LSB -> ciphertext -> Vigenère (dekripsi) + kunci -> plaintext

## Catatan
- Gunakan PNG/BMP. Stego-image jangan di-screenshot atau dikompres (JPEG) karena pesan rusak.
- Kunci disarankan minimal 8 huruf.

## Demo
[isi link GitHub Pages di sini]
