import { db, midBase, wrap } from './_lib.js';
export default wrap(async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method tidak didukung' });
  const { items = [], customer = {} } = req.body || {};
  if (!items.length || !customer.name || !customer.phone) return res.status(400).json({ error: 'Nama, nomor HP, dan pesanan wajib diisi' });
  const ids = items.map((i) => Number(i.id)).filter(Number.isInteger);
  const prods = await db('/products?active=eq.true&id=in.(' + ids.join(',') + ')');
  const lines = [];
  for (const i of items) {
    const p = prods.find((x) => x.id === Number(i.id));
    const q = Math.max(1, Math.floor(Number(i.qty)));
    if (!p) return res.status(400).json({ error: 'Ada menu yang sudah tidak tersedia' });
    if (p.stock < q) return res.status(400).json({ error: `Stok ${p.name} tinggal ${p.stock}` });
    lines.push({ id: String(p.id), name: p.name, price: p.price, quantity: q }); // harga dari database, bukan dari browser
  }
  const total = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const order_id = 'RA-' + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 90 + 10);
  await db('/orders', 'POST', { order_id, customer_name: customer.name, customer_email: customer.email || null, customer_phone: customer.phone, items: lines, total });
  const r = await fetch(midBase() + '/snap/v1/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: 'Basic ' + Buffer.from(process.env.MIDTRANS_SERVER_KEY + ':').toString('base64') },
        body: JSON.stringify({ transaction_details: { order_id, gross_amount: total }, item_details: lines, customer_details: { first_name: customer.name, phone: customer.phone, ...(customer.email ? { email: customer.email } : {}) } }),
  });
  const m = await r.json();
  if (!r.ok) throw new Error((m.error_messages || []).join(', ') || m.status_message || JSON.stringify(m));
  res.status(200).json({ token: m.token, order_id });
});
