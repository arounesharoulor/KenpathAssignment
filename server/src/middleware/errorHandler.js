export function errorHandler(err, req, res, _next) {
  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }

  // PostgreSQL unique violation
  if (err.code === '23505') {
    return res.status(409).json({ error: 'Duplicate record conflict.' });
  }

  console.error(err);
  return res.status(500).json({ error: 'Internal server error.' });
}
