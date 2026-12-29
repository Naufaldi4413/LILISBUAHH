import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';
export default async function Promo() {
  const vs = await db.voucher.findMany({ where: { active: true } });
  return (<div className="nofoot"><h1>Promo Aktif</h1>{vs.map((v) => <div className="card promo" key={v.id}><h3>{v.title}</h3><p>Diskon {v.percent}% — kode: <b>{v.code}</b></p>{v.minSubtotal > 0 && <p>Minimal belanja Rp {v.minSubtotal.toLocaleString('id-ID')}, potongan maksimal Rp {v.maxDiscount.toLocaleString('id-ID')}. Satu kali per pelanggan, tidak bisa digabung promo lain.</p>}{v.endsAt && <p>Berlaku sampai {v.endsAt.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'long' })}.</p>}</div>)}
    {!vs.length && <p>Belum ada promo.</p>}</div>);
}
