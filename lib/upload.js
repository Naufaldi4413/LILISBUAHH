import { db } from '@/lib/db';

const MAKS = 600 * 1024; // browser sudah mengecilkan foto, batas ini hanya pengaman

// data URL hasil unggahan -> disimpan di tabel Image, dikembalikan alamat internalnya
export async function savePhoto(dataUrl) {
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (!m) throw new Error('File foto tidak valid');
  const data = Buffer.from(m[1], 'base64');
  if (data.length > MAKS || data[0] !== 0xff || data[1] !== 0xd8) throw new Error('File foto tidak valid atau terlalu besar');
  const img = await db.image.create({ data: { mime: 'image/jpeg', data } });
  return `/api/img/${img.id}`;
}

export async function deletePhoto(url) {
  const m = /^\/api\/img\/(\d+)$/.exec(url || '');
  if (m) await db.image.deleteMany({ where: { id: +m[1] } });
}
