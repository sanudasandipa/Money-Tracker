const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // YYYY-MM-DD (no timezone surprises)
    item: { type: String, required: true, trim: true, maxlength: 100 },
    category: { type: String, required: true, enum: ['need', 'want', 'culture', 'unexpected'] },
    amount: { type: Number, required: true, min: 0.01, max: 1e9 },
  },
  { timestamps: true }
);

expenseSchema.index({ user: 1, date: 1 });

module.exports = mongoose.model('Expense', expenseSchema);
