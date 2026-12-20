import crypto from 'node:crypto';
import { db, wrap } from './_lib.js';
// Daftarkan URL ini di Midtrans: Settings > Configuration > Payment Notification URL
export default wrap(async (req, res) => {
  const n = req.body || {};
  const sig = crypto.createHash('sha512').update(String(n.order_id) + n.status_code + n.gross_amount + process.env.MIDTRANS_SERVER_KEY).digest('hex');
  if (sig !== n.signature_key) return res.status(403).json({ error: 'Signature tidak valid' });
  const s = n.transaction_status;
  const status = s === 'settlement' || (s === 'capture' && n.fraud_status === 'accept') ? 'paid' : ['deny', 'cancel', 'expire', 'failure'].includes(s) ? 'failed' : 'pending';
  const q = '/orders?order_id=eq.' + encodeURIComponent(n.order_id);
  const [o] = await db(q);
  if (!o) return res.status(404).json({ error: 'Order tidak ditemukan' });
  if (status === 'paid' && o.status !== 'paid') {
    for (const l of o.items) {
      const [p] = await db('/products?id=eq.' + l.id);
      if (p) await db('/products?id=eq.' + p.id, 'PATCH', { stock: Math.max(0, p.stock - l.quantity) });
    }
  }
  await db(q, 'PATCH', { status, payment_type: n.payment_type });
  res.status(200).json({ ok: true });
});
