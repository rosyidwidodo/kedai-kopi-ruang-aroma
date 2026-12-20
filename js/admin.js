const $ = (s) => document.querySelector(s);
const rp = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let pw = sessionStorage.pw || '', prods = [], orders = [], editId = null;
const api = async (u, m = 'GET', b) => {
  const r = await fetch(u, { method: m, headers: { 'Content-Type': 'application/json', 'x-admin-password': pw }, body: b && JSON.stringify(b) });
  const d = await r.json(); if (!r.ok) throw new Error(d.error || r.status); return d;
};
async function refresh() {
  [prods, orders] = await Promise.all([api('/api/products'), api('/api/orders')]);
  const paid = orders.filter((o) => o.status === 'paid');
  $('#stats').innerHTML = [['Omzet (lunas)', rp(paid.reduce((s, o) => s + o.total, 0))], ['Pesanan lunas', paid.length], ['Menunggu bayar', orders.filter((o) => o.status === 'pending').length], ['Produk aktif', prods.filter((p) => p.active).length]].map(([k, v]) => `<div class="stat"><span class="mut">${k}</span><b>${v}</b></div>`).join('');
  $('#obody').innerHTML = orders.length ? orders.map((o) => `<tr><td data-l="Waktu">${new Date(o.created_at).toLocaleString('id-ID')}</td><td data-l="Order">${esc(o.order_id)}</td><td data-l="Pelanggan">${esc(o.customer_name)} <span class="mut">${esc(o.customer_phone)}</span></td><td data-l="Pesanan">${o.items.map((i) => esc(i.name) + ' ×' + i.quantity).join(', ')}</td><td data-l="Total">${rp(o.total)}</td><td data-l="Status"><span class="tag ${o.status}">${o.status}</span></td></tr>`).join('') : '<tr><td colspan="6" class="mut">Belum ada pesanan.</td></tr>';
  $('#pbody').innerHTML = prods.map((p) => `<tr><td data-l="Menu">${esc(p.name)}</td><td data-l="Harga">${rp(p.price)}</td><td data-l="Stok">${p.stock}</td><td data-l="Status">${p.active ? 'Tampil' : 'Disembunyikan'}</td><td><button class="btn ghost sm" data-edit="${p.id}">Edit</button> <button class="btn ghost sm" data-del="${p.id}">Hapus</button></td></tr>`).join('');
}
async function enter() {
  try { await refresh(); sessionStorage.pw = pw; $('#login').hidden = true; $('#app').hidden = false; $('#lerr').textContent = ''; }
  catch (e) { $('#lerr').textContent = e.message; }
}
$('#login').addEventListener('submit', (e) => { e.preventDefault(); pw = $('#pw').value; enter(); });
const reset = () => { editId = null; $('#pf').reset(); $('#psave').textContent = 'Simpan produk'; $('#pcancel').hidden = true; };
$('#pcancel').onclick = reset;
$('#pf').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target)); f.active = e.target.active.checked;
  try { await api('/api/products' + (editId ? '?id=' + editId : ''), editId ? 'PATCH' : 'POST', f); reset(); await refresh(); $('#err').textContent = ''; }
  catch (er) { $('#err').textContent = er.message; }
});
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tab) { document.querySelectorAll('.tabs .btn').forEach((x) => x.className = 'btn ' + (x === b ? 'on' : 'ghost')); $('#orders').hidden = b.dataset.tab !== 'orders'; $('#prods').hidden = b.dataset.tab !== 'prods'; }
  if (b.dataset.edit) { const p = prods.find((x) => x.id == b.dataset.edit), f = $('#pf'); editId = p.id; ['name', 'price', 'stock', 'img', 'description'].forEach((k) => (f[k].value = p[k] ?? '')); f.active.checked = p.active; $('#psave').textContent = 'Update produk'; $('#pcancel').hidden = false; f.scrollIntoView(); }
  if (b.dataset.del && confirm('Hapus menu ini?')) { try { await api('/api/products?id=' + b.dataset.del, 'DELETE'); await refresh(); } catch (er) { $('#err').textContent = er.message; } }
});
if (pw) enter();
$('#logout').onclick = () => { sessionStorage.removeItem('pw'); location.reload(); };

