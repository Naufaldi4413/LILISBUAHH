import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
export async function POST(req) {
  const f = await req.json(); const percent = +f.percent;
  if (!(percent > 0 && percent <= 100)) return NextResponse.json({ error: 'Diskon 1-100%' }, { status: 400 });
  try { await db.voucher.create({ data: { code: String(f.code).trim().toUpperCase(), title: f.title, percent, minSubtotal: +f.minSubtotal || 0, maxDiscount: +f.maxDiscount || 0, endsAt: f.endsAt ? new Date(f.endsAt + 'T23:59:59+07:00') : null } }); }
  catch { return NextResponse.json({ error: 'Kode sudah dipakai' }, { status: 400 }); }
  return NextResponse.json({ ok: true });
}
