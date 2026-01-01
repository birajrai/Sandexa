// Shared authentication middleware for all routes
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  // Support both API (JSON) and web (redirect)
  if (req.accepts('json')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  res.redirect('/login');
}

module.exports = { ensureAuthenticated };