'use client';
import { useRouter } from 'next/navigation';
// kecilkan foto di browser (sisi terpanjang 900 px, JPEG) sebelum diunggah
async function kecilkan(file) {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
}

export default function AdminForm({ url, method = 'POST', title, fields, defaults = {}, redirect }) {
  const r = useRouter();
  const submit = async (e) => {
    e.preventDefault(); const form = e.target;
    const data = {};
    for (const f of fields) {
      const el = form.elements[f.name]; if (!el) continue;
      if (f.type !== 'file') { data[f.name] = el.value; continue; }
      if (!el.files[0]) continue;
      try { data[f.name] = await kecilkan(el.files[0]); } catch { return alert('Foto tidak bisa dibaca. Pilih file JPG atau PNG.'); }
    }
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); const d = await res.json();
    if (!res.ok) return alert(d.error);
    if (redirect) r.push(redirect); else { form.reset(); r.refresh(); }
  };
  return (<form className="card" onSubmit={submit}><h3>{title}</h3>
    {fields.map((f) => f.type === 'textarea'
      ? <textarea key={f.name} name={f.name} placeholder={f.label} defaultValue={defaults[f.name]} />
      : f.type === 'file'
      ? <label key={f.name}>{f.label}<input name={f.name} type="file" accept="image/*" /></label>
      : <label key={f.name}><input name={f.name} type={f.type === 'url' ? 'url' : f.type || 'text'} placeholder={f.label} defaultValue={defaults[f.name]} required={f.req} /></label>)}
    <button>Simpan</button></form>);
}
