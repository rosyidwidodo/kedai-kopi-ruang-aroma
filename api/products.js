import { db, isAdmin, wrap } from './_lib.js';
export default wrap(async (req, res) => {
  if (req.method === 'GET') {
    const rows = await db('/products?select=*&order=id.asc' + (isAdmin(req) ? '' : '&active=eq.true'));
    return res.status(200).json(rows);
  }
  if (!isAdmin(req)) return res.status(401).json({ error: 'Password admin salah' });
  const b = req.body || {};
  const f = { name: b.name, description: b.description, price: Number(b.price), img: b.img, stock: Number(b.stock), active: b.active !== false };
  if (!f.name || !(f.price >= 0)) return res.status(400).json({ error: 'Nama dan harga wajib diisi' });
  const id = Number(req.query.id);
  if (req.method === 'POST') return res.status(201).json(await db('/products', 'POST', f));
  if (req.method === 'PATCH') return res.status(200).json(await db('/products?id=eq.' + id, 'PATCH', f));
  if (req.method === 'DELETE') { await db('/products?id=eq.' + id, 'DELETE'); return res.status(200).json({ ok: true }); }
  res.status(405).json({ error: 'Method tidak didukung' });
});
