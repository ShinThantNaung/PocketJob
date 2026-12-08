export function notImplemented(_req, res) {
  res.set('Cache-Control', 'no-store');
  res.status(501).json({ error: 'Endpoint not implemented' });
}
