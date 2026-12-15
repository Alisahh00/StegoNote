function bersihkanKunci(kunci) {
  return kunci.toUpperCase().replace(/[^A-Z]/g, "");
}

function vigenere(teks, kunci, dekripsi) {
  kunci = bersihkanKunci(kunci);
  if (kunci === "") return teks;

  let hasil = "";
  let j = 0; // posisi huruf kunci

  for (const ch of teks) {
    const kode = ch.charCodeAt(0);
    let awal; // 65 = 'A', 97 = 'a'
    if (kode >= 65 && kode <= 90) awal = 65;
    else if (kode >= 97 && kode <= 122) awal = 97;
    else { hasil += ch; continue; }

    const p = kode - awal;                              // nilai huruf 0-25
    const k = kunci.charCodeAt(j % kunci.length) - 65;  // nilai kunci 0-25
    j++;

    const c = dekripsi ? (p - k + 26) % 26 : (p + k) % 26;
    hasil += String.fromCharCode(awal + c);
  }
  return hasil;
}

if (typeof module !== "undefined") module.exports = { vigenere, bersihkanKunci };
