const jwt = require('jsonwebtoken');

module.exports = function auth(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ message: 'Please log in' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.sub;
    next();
  } catch {
    res.clearCookie('token');
    res.status(401).json({ message: 'Session expired, please log in again' });
  }
};
