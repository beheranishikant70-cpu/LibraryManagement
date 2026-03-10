const mongoose = require('mongoose');

const borrowSchema = new mongoose.Schema({
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bookId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  issueDate:  { type: Date, default: Date.now },
  dueDate:    { type: Date, required: true },
  returnDate: { type: Date, default: null },
  status:     { type: String, enum: ['borrowed', 'returned', 'overdue'], default: 'borrowed' },
  fine:       { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Borrow', borrowSchema);
