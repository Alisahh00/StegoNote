const $ = id => document.getElementById(id);

let cover = null;        // ImageData gambar asli
let stego = null;        // ImageData gambar untuk diekstrak

// ---------- bantu
function pesan(id, teks, jenis) {
  const e = $(id);
  e.textContent = teks;
  e.className = "msg " + (jenis || "");
}

function gambarKeData(img) {
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const x = c.getContext("2d");
  x.fillStyle = "#fff";               // latar putih agar PNG transparan aman
  x.fillRect(0, 0, c.width, c.height);
  x.drawImage(img, 0, 0);
  return x.getImageData(0, 0, c.width, c.height);
}

function bacaFile(file) {
  return new Promise((ok, gagal) => {
    const img = new Image();
    img.onload = () => { ok(gambarKeData(img)); URL.revokeObjectURL(img.src); };
    img.onerror = () => gagal(new Error("Gambar tidak bisa dibaca."));
    img.src = URL.createObjectURL(file);
  });
}

function tampilkan(canvas, imgData) {
  canvas.width = imgData.width;
  canvas.height = imgData.height;
  canvas.getContext("2d").putImageData(imgData, 0, 0);
  canvas.hidden = false;
}

// ---------- tab
$("tab1").onclick = () => gantiTab(1);
$("tab2").onclick = () => gantiTab(2);
function gantiTab(n) {
  $("panel1").hidden = n !== 1;
  $("panel2").hidden = n !== 2;
  $("tab1").setAttribute("aria-selected", n === 1);
  $("tab2").setAttribute("aria-selected", n === 2);
}

// ---------- tab Sembunyikan
function segarkan() {
  const teks = $("pesan").value, kunci = $("kunci").value;
  const cipher = vigenere(teks, kunci, false);
  $("cipher").textContent = teks ? cipher : "-";

  if (!cover) { $("btnSisip").disabled = true; return; }

  const byte = teksKeByte(cipher);
  const butuh = bitDibutuhkan(byte);
  const kapasitas = hitungKapasitas(cover.width, cover.height);
  $("kapasitas").textContent =
    `Kapasitas ${kapasitas.toLocaleString("id-ID")} bit. ` +
    `Dibutuhkan ${butuh.toLocaleString("id-ID")} bit.`;
  $("bar").style.width = Math.min(100, butuh / kapasitas * 100) + "%";
  $("btnSisip").disabled = !(teks && bersihkanKunci(kunci) && butuh <= kapasitas);
}
$("pesan").addEventListener("input", segarkan);
$("kunci").addEventListener("input", segarkan);

$("fileCover").onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    cover = await bacaFile(f);
    tampilkan($("cvCover"), cover);
    pesan("pesan1", "");
    segarkan();
  } catch (err) { pesan("pesan1", err.message, "err"); }
};

$("btnContoh").onclick = () => {
  $("pesan").value = "RAHASIA";
  $("kunci").value = "KUNCI";
  segarkan();
};

$("btnSisip").onclick = () => {
  const cipher = vigenere($("pesan").value, $("kunci").value, false);
  const byte = teksKeByte(cipher);

  const hasil = new ImageData(new Uint8ClampedArray(cover.data), cover.width, cover.height);
  const bit = sisipkan(hasil, byte);
  const psnr = hitungPSNR(cover, hasil);

  tampilkan($("cvHasil"), hasil);
  $("sUkuran").textContent = `${cover.width}×${cover.height}`;
  $("sBit").textContent = bit.toLocaleString("id-ID");
  $("sPsnr").textContent = psnr === Infinity ? "∞" : psnr.toFixed(2);
  $("biner").textContent = byteKeBiner(byte);
  $("hasilBox").hidden = false;
  pesan("pesan1", "Pesan berhasil disembunyikan.", "ok");
};

$("btnUnduh").onclick = () => {
  $("cvHasil").toBlob(blob => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "stegonote.png";
    a.click();
    URL.revokeObjectURL(a.href);
  }, "image/png");
};

// ---------- tab Ekstrak
function segarkan2() {
  $("btnEkstrak").disabled = !(stego && bersihkanKunci($("kunci2").value));
}
$("kunci2").addEventListener("input", segarkan2);

$("fileStego").onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    stego = await bacaFile(f);
    tampilkan($("cvStego"), stego);
    pesan("pesan2", "");
  } catch (err) { stego = null; pesan("pesan2", err.message, "err"); }
  segarkan2();
};

$("btnEkstrak").onclick = () => {
  try {
    const byte = ekstrak(stego);
    const cipher = byteKeTeks(byte);
    $("cipher2").textContent = cipher;
    $("plain").textContent = vigenere(cipher, $("kunci2").value, true);
    pesan("pesan2", "Ekstraksi selesai. Jika hasil tidak terbaca, kemungkinan kunci salah.", "ok");
  } catch (err) {
    $("cipher2").textContent = "-";
    $("plain").textContent = "-";
    pesan("pesan2", err instanceof TypeError
      ? "Data di gambar bukan pesan StegoNote yang valid." : err.message, "err");
  }
};
