import { db } from '@/lib/db';

export async function GET(_, { params }) {
  const id = +params.id;
  const img = Number.isInteger(id) && id > 0 ? await db.image.findUnique({ where: { id } }) : null;
  if (!img) return new Response('Tidak ditemukan', { status: 404 });
  return new Response(img.data, { headers: { 'Content-Type': img.mime, 'Cache-Control': 'public, max-age=31536000, immutable' } });
}
