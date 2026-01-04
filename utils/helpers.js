const crypto = require('crypto');

/**
 * Generate a unique form ID
 */
function generateFormId() {
  return crypto.randomBytes(16).toString('hex');
}

/**
 * Sanitize user input to prevent XSS
 */
function sanitizeInput(input) {
  if (input === null || input === undefined) return '';
  const str = String(input);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Format date for display
 */
function formatDate(date) {
  if (!date) return '';
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Get client IP address from request
 */
function getClientIP(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.headers['x-real-ip'] ||
    req.connection.remoteAddress ||
    req.socket.remoteAddress ||
    'unknown';
}

/**
 * Determine if secure cookies should be used
 * @param {string} baseURL - The base URL of the application
 * @returns {boolean} - True if secure cookies should be enabled
 */
function shouldUseSecureCookies(baseURL) {
  return process.env.NODE_ENV === 'production' || baseURL.startsWith('https');
}

module.exports = {
  generateFormId,
  sanitizeInput,
  formatDate,
  getClientIP,
  shouldUseSecureCookies,
  // Shared authentication middleware for all routes
  ensureAuthenticated: function ensureAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
      return next();
    }
    // If API route, send JSON, else redirect
    if (req.originalUrl.startsWith('/api/') || req.accepts('json') === 'json') {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    res.redirect('/login');
  }
};

