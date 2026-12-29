// Samakan database dengan data mitra.
// node prisma/data-mitra.js             -> hanya menampilkan rencana
// node prisma/data-mitra.js --terapkan  -> menulis ke database
const fs = require('fs'), path = require('path');
const { PrismaClient } = require('@prisma/client'); const p = new PrismaClient();
const GO = process.argv.includes('--terapkan');
// [nama, harga, satuan, stok]; stok = batas bawah perkiraan mitra, null = belum ada angka
const BUAH = [
  ['Apel Fuji', 35000, 'kg', 10], ['Apel Merah', 30000, 'kg', 10], ['Jeruk Santang', 28000, 'kg', 15], ['Jeruk Lokal', 20000, 'kg', 15],
  ['Mangga Harum Manis', 25000, 'kg', 15], ['Anggur Merah', 45000, 'kg', 4], ['Anggur Hijau', 50000, 'kg', 4],
  ['Pisang Ambon', 18000, 'sisir', 5], ['Pisang Cavendish', 22000, 'sisir', 5], ['Semangka', 12000, 'kg', null], ['Melon', 18000, 'kg', null],
  ['Pepaya', 15000, 'kg', null], ['Buah Naga', 20000, 'kg', null], ['Alpukat', 25000, 'kg', null], ['Jambu Kristal', 18000, 'kg', null],
];
const LAMA = { Semangka: 'Semangka Merah' };
const slug = (s) => s.toLowerCase().replace(/ /g, '-');
(async () => {
  const semua = await p.product.findMany(); const dipakai = new Set();
  for (const [name, price, unit, stock] of BUAH) {
    const ada = semua.find((x) => !dipakai.has(x.id) && [name, LAMA[name]].some((n) => n && x.name.trim().toLowerCase() === n.toLowerCase()));
    const file = `/foto/${slug(name)}.jpg`;
    const image = fs.existsSync(path.join(__dirname, '../public', file)) ? file : ''; // tanpa foto asli: pakai ilustrasi
    const data = { name, price, unit, ...((image || !ada) && { image }), archived: false, description: `${name}, dijual per ${unit}.`, ...(stock !== null && { stock }) };
    console.log(ada ? 'Ubah  ' : 'Tambah', name, price + '/' + unit, 'stok', stock ?? ada?.stock ?? 0, image ? '' : '(belum ada foto)');
    if (ada) dipakai.add(ada.id);
    if (GO) ada ? await p.product.update({ where: { id: ada.id }, data }) : await p.product.create({ data });
  }
  for (const x of semua.filter((x) => !dipakai.has(x.id) && !x.archived)) {
    console.log('Arsipkan (tidak ada di data mitra):', x.name);
    if (GO) await p.product.update({ where: { id: x.id }, data: { archived: true } });
  }
  const semuaUlasan = process.argv.includes('--hapus-semua-ulasan');
  for (const u of await p.review.findMany()) {
    const uji = semuaUlasan || /^\s*(te+s|test|coba|percobaan|asd)/i.test(u.comment);
    console.log(uji ? 'Hapus ulasan:' : 'Ulasan dipertahankan (cek manual):', u.name, JSON.stringify(u.comment));
    if (GO && uji) await p.review.delete({ where: { id: u.id } });
  }
  const promo = { title: 'Diskon 10% (maks. Rp10.000, min. belanja Rp50.000)', percent: 10, minSubtotal: 50000, maxDiscount: 10000, active: true };
  const bayar = {
    QRIS: { label: 'QRIS', enabled: false },
    TRANSFER: { label: 'Transfer DANA', bank: 'DANA', note: 'Nomor DANA diberikan penjual lewat WhatsApp 0822-2850-3755.', enabled: true },
    COD: { label: 'Tunai / COD', note: 'Bayar tunai saat pesanan diantar atau diambil di toko.', enabled: true },
  };
  console.log('Promo LILIS10 dan metode pembayaran disesuaikan.');
  if (GO) {
    await p.voucher.upsert({ where: { code: 'LILIS10' }, update: promo, create: { code: 'LILIS10', ...promo } });
    for (const [key, d] of Object.entries(bayar)) await p.paymentMethod.upsert({ where: { key }, update: d, create: { key, ...d } });
  }
  console.log(GO ? 'SELESAI, data tersimpan.' : 'Ini baru rencana. Tambahkan --terapkan untuk menyimpan.');
  await p.$disconnect();
})();
