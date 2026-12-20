import { db, midBase, wrap } from './_lib.js';
// Dipanggil Midtrans (POST) atau manual lewat /api/notify?order_id=XXX
// Status selalu diambil langsung dari Midtrans, jadi tidak bisa dipalsukan.
export default wrap(async (req, res) => {
  const order_id = (req.body && req.body.order_id) || req.query.order_id;
  if (!order_id) return res.status(400).json({ error: 'order_id wajib diisi' });
  const r = await fetch(midBase().replace('app.', 'api.') + '/v2/' + encodeURIComponent(order_id) + '/status', {
    headers: { Accept: 'application/json', Authorization: 'Basic ' + Buffer.from(process.env.MIDTRANS_SERVER_KEY + ':').toString('base64') },
  });
  const n = await r.json();
  if (!n.transaction_status) return res.status(404).json({ error: 'Transaksi tidak ditemukan di Midtrans', detail: n.status_message || n });
  const s = n.transaction_status;
  const status = s === 'settlement' || (s === 'capture' && n.fraud_status === 'accept') ? 'paid' : ['deny', 'cancel', 'expire', 'failure'].includes(s) ? 'failed' : 'pending';
  const q = '/orders?order_id=eq.' + encodeURIComponent(order_id);
  const [o] = await db(q);
  if (!o) return res.status(404).json({ error: 'Order tidak ditemukan di database' });
  if (status === 'paid' && o.status !== 'paid') {
    for (const l of o.items) {
      const [p] = await db('/products?id=eq.' + l.id);
      if (p) await db('/products?id=eq.' + p.id, 'PATCH', { stock: Math.max(0, p.stock - l.quantity) });
    }
  }
  await db(q, 'PATCH', { status, payment_type: n.payment_type || null });
  res.status(200).json({ order_id, status });
});
