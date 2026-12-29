import { db } from '@/lib/db';
import { savePhoto, deletePhoto } from '@/lib/upload';
import { NextResponse } from 'next/server';
const bad = (m) => NextResponse.json({ error: m }, { status: 400 });
export async function PATCH(req, { params }) {
  const id = +params.id;
  const body = await req.json();
  try {
    if ('name' in body) {
      if (!String(body.name).trim() || !Number.isInteger(+body.price) || +body.price <= 0) return bad('Nama wajib diisi dan harga harus lebih dari 0');
      const data = { name: body.name, price: +body.price, unit: body.unit || 'kg', category: body.category || 'Buah', description: body.description || '' };
      let lama = '';
      if (body.image) { // hanya diganti bila admin memilih file baru
        lama = (await db.product.findUnique({ where: { id } }))?.image;
        data.image = await savePhoto(body.image);
      }
      await db.product.update({ where: { id }, data });
      await deletePhoto(lama);
      return NextResponse.json({ ok: true });
    }
    if ('archived' in body) { await db.product.update({ where: { id }, data: { archived: !!body.archived } }); return NextResponse.json({ ok: true }); }
    const { type, qty } = body;
    if (!['MASUK', 'KELUAR'].includes(type) || !Number.isInteger(qty) || qty <= 0) return bad('Jumlah harus bilangan bulat lebih dari 0');
    const p = await db.product.findUnique({ where: { id } });
    const delta = type === 'MASUK' ? qty : -qty;
    if (p.stock + delta < 0) return bad('Stok tidak cukup');
    await db.$transaction([
      db.product.update({ where: { id }, data: { stock: { increment: delta } } }),
      db.stockLog.create({ data: { productId: id, type, qty, note: type === 'MASUK' ? 'Stok masuk manual' : 'Stok keluar manual' } }),
    ]);
    return NextResponse.json({ ok: true });
  } catch (e) { return bad(e.message); }
}
export async function DELETE(_, { params }) {
  const id = +params.id;
  if (await db.orderItem.count({ where: { productId: id } })) {
    await db.product.update({ where: { id }, data: { archived: true } });
    return NextResponse.json({ ok: true, message: 'Produk ini sudah pernah dipesan, jadi tidak dihapus permanen. Produk disembunyikan dari toko (diarsipkan) dan riwayat pesanan tetap utuh. Bisa ditampilkan lagi dari tabel produk.' });
  }
  try { await db.$transaction([db.stockLog.deleteMany({ where: { productId: id } }), db.review.deleteMany({ where: { productId: id } }), db.product.delete({ where: { id } })]); }
  catch { return bad('Produk tidak bisa dihapus'); }
  return NextResponse.json({ ok: true });
}
