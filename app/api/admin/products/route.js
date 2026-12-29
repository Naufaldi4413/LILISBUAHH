import { db } from '@/lib/db';
import { savePhoto } from '@/lib/upload';
import { NextResponse } from 'next/server';
export async function POST(req) {
  try {
    const f = await req.json();
    const stock = +f.stock || 0;
    if (!String(f.name || '').trim() || !Number.isInteger(+f.price) || +f.price <= 0 || !Number.isInteger(stock) || stock < 0) return NextResponse.json({ error: 'Nama wajib diisi, harga harus lebih dari 0, stok tidak boleh negatif' }, { status: 400 });
    const image = f.image ? await savePhoto(f.image) : '';
    const p = await db.product.create({ data: { name: f.name, price: +f.price, unit: f.unit || 'kg', stock, category: f.category || 'Buah', description: f.description || '', image } });
    if (stock > 0) await db.stockLog.create({ data: { productId: p.id, type: 'MASUK', qty: stock, note: 'Stok awal' } });
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 400 }); }
}
