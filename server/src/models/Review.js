const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    weekStart: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // the Monday of the week
    unnecessary: { type: String, default: '', maxlength: 1000 },
    overPlan: { type: String, enum: ['yes', 'no', ''], default: '' },
    overPlanNote: { type: String, default: '', maxlength: 1000 },
    nextChange: { type: String, default: '', maxlength: 1000 },
  },
  { timestamps: true }
);

reviewSchema.index({ user: 1, weekStart: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
