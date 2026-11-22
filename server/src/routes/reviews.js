const router = require('express').Router();
const { body, param } = require('express-validator');
const Review = require('../models/Review');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(auth);

const weekParam = param('weekStart').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Invalid week');

router.get('/', async (req, res, next) => {
  try {
    const reviews = await Review.find({ user: req.userId }).sort({ weekStart: -1 }).limit(30).lean();
    res.json({ reviews });
  } catch (e) {
    next(e);
  }
});

router.get('/:weekStart', [weekParam], validate, async (req, res, next) => {
  try {
    const review = await Review.findOne({ user: req.userId, weekStart: req.params.weekStart }).lean();
    res.json({ review });
  } catch (e) {
    next(e);
  }
});

router.put(
  '/:weekStart',
  [
    weekParam,
    body('unnecessary').optional().isString().isLength({ max: 1000 }),
    body('overPlan').optional().isIn(['yes', 'no', '']),
    body('overPlanNote').optional().isString().isLength({ max: 1000 }),
    body('nextChange').optional().isString().isLength({ max: 1000 }),
  ],
  validate,
  async (req, res, next) => {
    try {
      const update = {};
      for (const k of ['unnecessary', 'overPlan', 'overPlanNote', 'nextChange']) if (req.body[k] !== undefined) update[k] = req.body[k];
      const review = await Review.findOneAndUpdate(
        { user: req.userId, weekStart: req.params.weekStart },
        { $set: update },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
      res.json({ review });
    } catch (e) {
      next(e);
    }
  }
);

module.exports = router;
