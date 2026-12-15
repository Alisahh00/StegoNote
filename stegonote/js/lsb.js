
// ---- Tahap 2: teks <-> byte <-> string biner
function teksKeByte(teks) {
  return new TextEncoder().encode(teks);           // ASCII/UTF-8 jadi byte
}
function byteKeTeks(byte) {
  return new TextDecoder("utf-8", { fatal: true }).decode(byte);
}
function byteKeBiner(byte) {                        // untuk ditampilkan/dipelajari
  return Array.from(byte, b => b.toString(2).padStart(8, "0")).join(" ");
}

// ---- Tahap 3: kapasitas (bit) = lebar x tinggi x 3
function hitungKapasitas(lebar, tinggi) {
  return lebar * tinggi * 3;
}
function bitDibutuhkan(byte) {
  return 32 + byte.length * 8;                      // 32 bit header panjang
}

// ---- Tahap 4: sisipkan bit ke LSB
// imgData = ImageData dari canvas (data: R,G,B,A,R,G,B,A,...)
function sisipkan(imgData, byte) {
  const d = imgData.data;
  const total = bitDibutuhkan(byte);

  function ambilBit(i) {
    if (i < 32) return (byte.length >>> (31 - i)) & 1;  // 32 bit panjang
    const n = i - 32;
    return (byte[n >> 3] >> (7 - (n & 7))) & 1;         // bit data
  }

  for (let i = 0; i < total; i++) {
    const idx = Math.floor(i / 3) * 4 + (i % 3);        // lewati kanal alpha
    d[idx] = (d[idx] & 254) | ambilBit(i);              // ganti LSB
  }
  return total;
}

// ---- Tahap 5: ekstrak bit dari LSB
function ekstrak(imgData) {
  const d = imgData.data;
  const kapasitas = hitungKapasitas(imgData.width, imgData.height);
  const bacaBit = i => d[Math.floor(i / 3) * 4 + (i % 3)] & 1;

  if (kapasitas < 32) throw new Error("Gambar terlalu kecil.");

  let panjang = 0;
  for (let i = 0; i < 32; i++) panjang = panjang * 2 + bacaBit(i);
  if (panjang <= 0 || 32 + panjang * 8 > kapasitas)
    throw new Error("Tidak ditemukan pesan StegoNote di gambar ini.");

  const byte = new Uint8Array(panjang);
  for (let n = 0; n < panjang * 8; n++)
    byte[n >> 3] |= bacaBit(32 + n) << (7 - (n & 7));
  return byte;
}

// ---- Tahap 6: kualitas gambar (PSNR, makin besar makin mirip)
function hitungPSNR(asli, baru) {
  let jumlah = 0;
  for (let i = 0; i < asli.data.length; i += 4)
    for (let c = 0; c < 3; c++) {
      const selisih = asli.data[i + c] - baru.data[i + c];
      jumlah += selisih * selisih;
    }
  const mse = jumlah / (asli.width * asli.height * 3);
  return mse === 0 ? Infinity : 10 * Math.log10(255 * 255 / mse);
}

if (typeof module !== "undefined")
  module.exports = { teksKeByte, byteKeTeks, byteKeBiner, hitungKapasitas,
                     bitDibutuhkan, sisipkan, ekstrak, hitungPSNR };
