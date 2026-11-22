const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    weeklyBudget: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: 'Rs', trim: true, maxlength: 6 },
    failedLogins: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.methods.toSafe = function () {
  return { id: this._id, name: this.name, email: this.email, weeklyBudget: this.weeklyBudget, currency: this.currency };
};

module.exports = mongoose.model('User', userSchema);
