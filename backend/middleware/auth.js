/**
 * Authentication & Authorization Middleware using express-session
 */

// Middleware to check if user is logged in
function isAuthenticated(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized: Please log in to proceed.' });
}

// Middleware to check if user has faculty role
function isFaculty(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ error: 'Unauthorized: Session expired or not logged in.' });
  }

  if (req.session.user.role !== 'faculty') {
    return res.status(403).json({
      error: 'Forbidden: Access restricted to Faculty members only.',
    });
  }

  next();
}

module.exports = {
  isAuthenticated,
  isFaculty,
};
