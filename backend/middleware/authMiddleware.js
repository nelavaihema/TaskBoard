const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer '))
      return res
        .status(401)
        .json({ success: false, message: 'Authentication token required' });
    const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user)
      return res
        .status(401)
        .json({ success: false, message: 'User no longer exists' });
    req.user = user;
    next();
  } catch (error) {
    return res
      .status(401)
      .json({
        success: false,
        message:
          error.name === 'TokenExpiredError'
            ? 'Token expired'
            : 'Invalid token',
      });
  }
};
module.exports = protect;
