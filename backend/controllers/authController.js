const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});
const tokenFor = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password)
      return res
        .status(400)
        .json({
          success: false,
          message: 'Name, email, and password are required',
        });
    if (password.length < 6)
      return res
        .status(400)
        .json({
          success: false,
          message: 'Password must be at least 6 characters',
        });
    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: await bcrypt.hash(password, 12),
    });
    res
      .status(201)
      .json({
        success: true,
        message: 'Registration successful',
        user: publicUser(user),
      });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const user = await User.findOne({
      email: req.body.email?.trim().toLowerCase(),
    });
    if (
      !user ||
      !(await bcrypt.compare(req.body.password || '', user.password))
    )
      return res
        .status(401)
        .json({ success: false, message: 'Invalid email or password' });
    res.json({
      success: true,
      message: 'Login successful',
      token: tokenFor(user._id),
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
};
