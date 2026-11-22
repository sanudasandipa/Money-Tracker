const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12); // equalises timing for unknown emails

const cookieBase = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict' };

const setSession = (res, userId) => {
  const token = jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, { ...cookieBase, maxAge: 7 * 24 * 60 * 60 * 1000 });
};

const strongPassword = (field) =>
  body(field)
    .isString()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be 8–72 characters')
    .matches(/[A-Za-z]/)
    .withMessage('Password needs at least one letter')
    .matches(/\d/)
    .withMessage('Password needs at least one number');

router.post(
  '/register',
  [
    body('name').isString().trim().isLength({ min: 1, max: 60 }).withMessage('Enter your name'),
    body('email').isEmail().withMessage('Enter a valid email').normalizeEmail(),
    strongPassword('password'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { name, email, password } = req.body;
      if (await User.exists({ email })) return res.status(409).json({ message: 'An account with this email already exists' });
      const hash = await bcrypt.hash(password, 12);
      const user = await User.create({ name, email, password: hash });
      setSession(res, user._id);
      res.status(201).json({ user: user.toSafe() });
    } catch (e) {
      next(e);
    }
  }
);

router.post(
  '/login',
  [body('email').isEmail().withMessage('Enter a valid email').normalizeEmail(), body('password').isString().notEmpty().withMessage('Enter your password')],
  validate,
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email }).select('+password +failedLogins +lockUntil');

      if (user && user.lockUntil && user.lockUntil > new Date()) {
        return res.status(423).json({ message: 'Too many failed attempts. Try again in a few minutes.' });
      }

      const ok = await bcrypt.compare(password, user ? user.password : DUMMY_HASH);
      if (!user || !ok) {
        if (user) {
          user.failedLogins = (user.failedLogins || 0) + 1;
          if (user.failedLogins >= MAX_FAILS) {
            user.lockUntil = new Date(Date.now() + LOCK_MS);
            user.failedLogins = 0;
          }
          await user.save();
        }
        return res.status(401).json({ message: 'Incorrect email or password' });
      }

      user.failedLogins = 0;
      user.lockUntil = undefined;
      await user.save();
      setSession(res, user._id);
      res.json({ user: user.toSafe() });
    } catch (e) {
      next(e);
    }
  }
);

router.post('/logout', (_req, res) => {
  res.clearCookie('token', cookieBase);
  res.json({ ok: true });
});

router.get('/me', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(401).json({ message: 'Please log in' });
    res.json({ user: user.toSafe() });
  } catch (e) {
    next(e);
  }
});

router.put(
  '/me',
  auth,
  [
    body('name').optional().isString().trim().isLength({ min: 1, max: 60 }).withMessage('Enter your name'),
    body('weeklyBudget').optional().isFloat({ min: 0, max: 1e9 }).withMessage('Budget must be 0 or more').toFloat(),
    body('currency').optional().isString().trim().isLength({ min: 1, max: 6 }).withMessage('Currency is 1–6 characters'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const update = {};
      for (const k of ['name', 'weeklyBudget', 'currency']) if (req.body[k] !== undefined) update[k] = req.body[k];
      const user = await User.findByIdAndUpdate(req.userId, update, { new: true });
      res.json({ user: user.toSafe() });
    } catch (e) {
      next(e);
    }
  }
);

router.put(
  '/password',
  auth,
  [body('currentPassword').isString().notEmpty().withMessage('Enter your current password'), strongPassword('newPassword')],
  validate,
  async (req, res, next) => {
    try {
      const user = await User.findById(req.userId).select('+password');
      if (!user || !(await bcrypt.compare(req.body.currentPassword, user.password))) {
        return res.status(401).json({ message: 'Current password is incorrect' });
      }
      user.password = await bcrypt.hash(req.body.newPassword, 12);
      await user.save();
      res.json({ ok: true });
    } catch (e) {
      next(e);
    }
  }
);

module.exports = router;
