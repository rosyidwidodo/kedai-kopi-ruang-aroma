import { db, isAdmin, wrap } from './_lib.js';
export default wrap(async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Password admin salah' });
  res.status(200).json(await db('/orders?select=*&order=created_at.desc&limit=200'));
});
