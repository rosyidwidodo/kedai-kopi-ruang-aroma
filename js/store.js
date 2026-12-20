const $ = (s) => document.querySelector(s);
const rp = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let products = [], cart = {};
try { cart = JSON.parse(localStorage.cart || '{}'); } catch {}
const toast = (m) => { const t = $('#toast'); t.textContent = m; t.className = 'show'; setTimeout(() => (t.className = ''), 3500); };
const save = () => { try { localStorage.cart = JSON.stringify(cart); } catch {} draw(); };
const lines = () => Object.entries(cart).map(([id, q]) => ({ p: products.find((x) => x.id == id), q })).filter((l) => l.p);

function grid() {
  const k = $('#q').value.toLowerCase();
  const l = products.filter((p) => (p.name + ' ' + p.description).toLowerCase().includes(k));
  $('#grid').innerHTML = l.length ? l.map((p) => `<article class="card"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy"><div><h3>${esc(p.name)}</h3><p class="mut">${esc(p.description)}</p><b>${rp(p.price)}</b><button class="btn" data-add="${p.id}" ${p.stock < 1 ? 'disabled' : ''}>${p.stock < 1 ? 'Habis' : 'Tambah'}</button></div></article>`).join('') : '<p class="mut">Menu tidak ditemukan.</p>';
}
function draw() {
  const L = lines(), t = L.reduce((s, l) => s + l.p.price * l.q, 0);
  $('#cnt').textContent = L.reduce((s, l) => s + l.q, 0);
  $('#total').textContent = rp(t);
  $('#lines').innerHTML = L.length ? L.map(({ p, q }) => `<div class="line"><img src="${esc(p.img)}" alt=""><div><b>${esc(p.name)}</b><br><span class="mut">${rp(p.price)}</span></div><div class="qty"><button data-dec="${p.id}" aria-label="Kurangi">−</button>${q}<button data-add="${p.id}" aria-label="Tambah">+</button></div></div>`).join('') : '<p class="mut">Keranjang masih kosong. Pilih menu dulu.</p>';
  $('#f').hidden = !L.length;
}
async function load() {
  try { const d = await (await fetch('/api/products')).json(); products = Array.isArray(d) ? d : []; } catch {}
  if (!products.length) $('#grid').innerHTML = '<p class="mut">Menu belum bisa dimuat. Coba muat ulang halaman.</p>'; else grid();
  draw();
}
document.addEventListener('click', (e) => {
  if (e.target.id === 'drawer' || e.target.id === 'close') return $('#drawer').classList.remove('open');
  if (e.target.closest('#cartBtn')) return $('#drawer').classList.add('open');
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.add) {
    const p = products.find((x) => x.id == b.dataset.add), n = (cart[p.id] || 0) + 1;
    if (n > p.stock) return toast(`Stok ${p.name} tinggal ${p.stock}`);
    cart[p.id] = n; save(); if (b.closest('.card')) toast(`${p.name} masuk keranjang`);
  } else if (b.dataset.dec) { const id = b.dataset.dec; if (--cart[id] <= 0) delete cart[id]; save(); }
});
$('#q').addEventListener('input', grid);

async function loadSnap() {
  if (window.snap) return;
  const c = await (await fetch('/api/config')).json();
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = c.snap; s.dataset.clientKey = c.clientKey; s.onload = ok; s.onerror = no; document.head.append(s); });
}
$('#f').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('#pay'); btn.disabled = true; btn.textContent = 'Memproses…';
  try {
    const customer = Object.fromEntries(new FormData(e.target));
    const items = lines().map((l) => ({ id: l.p.id, qty: l.q }));
    const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items, customer }) });
    const d = await r.json(); if (!r.ok) throw new Error(d.error);
    await loadSnap();
    const done = (m) => { cart = {}; save(); $('#drawer').classList.remove('open'); toast(m); load(); };
    window.snap.pay(d.token, {
      onSuccess: () => done('Pembayaran berhasil. Terima kasih!'),
      onPending: () => done('Pesanan dibuat. Selesaikan pembayaran ya.'),
      onError: () => toast('Pembayaran gagal. Coba lagi.'),
      onClose: () => toast('Pembayaran belum selesai.'),
    });
  } catch (err) { toast(err.message || 'Checkout gagal. Coba lagi.'); }
  btn.disabled = false; btn.textContent = 'Bayar sekarang';
});
load();
