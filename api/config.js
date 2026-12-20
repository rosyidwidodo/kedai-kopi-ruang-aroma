import { midBase } from './_lib.js';
export default (req, res) => res.status(200).json({ clientKey: process.env.MIDTRANS_CLIENT_KEY, snap: midBase() + '/snap/snap.js' });
