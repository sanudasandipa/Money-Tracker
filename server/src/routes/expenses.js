const router = require('express').Router();
const { body, query, param } = require('express-validator');
const Expense = require('../models/Expense');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(auth);

const dateRule = (chain) => chain.matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Use a valid date');
const fields = [
  dateRule(body('date')),
  body('item').isString().trim().isLength({ min: 1, max: 100 }).withMessage('Enter what you bought'),
  body('category').isIn(['need', 'want', 'culture', 'unexpected']).withMessage('Pick a category'),
  body('amount').isFloat({ min: 0.01, max: 1e9 }).withMessage('Enter an amount above 0').toFloat(),
];

router.get('/', [dateRule(query('from')), dateRule(query('to'))], validate, async (req, res, next) => {
  try {
    const expenses = await Expense.find({ user: req.userId, date: { $gte: req.query.from, $lte: req.query.to } })
      .sort({ date: -1, createdAt: -1 })
      .limit(1000)
      .lean();
    res.json({ expenses });
  } catch (e) {
    next(e);
  }
});

router.post('/', fields, validate, async (req, res, next) => {
  try {
    const { date, item, category, amount } = req.body;
    const expense = await Expense.create({ user: req.userId, date, item, category, amount });
    res.status(201).json({ expense });
  } catch (e) {
    next(e);
  }
});

router.put('/:id', [param('id').isMongoId(), ...fields], validate, async (req, res, next) => {
  try {
    const { date, item, category, amount } = req.body;
    const expense = await Expense.findOneAndUpdate({ _id: req.params.id, user: req.userId }, { date, item, category, amount }, { new: true });
    if (!expense) return res.status(404).json({ message: 'Entry not found' });
    res.json({ expense });
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', [param('id').isMongoId()], validate, async (req, res, next) => {
  try {
    const out = await Expense.deleteOne({ _id: req.params.id, user: req.userId });
    if (!out.deletedCount) return res.status(404).json({ message: 'Entry not found' });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
