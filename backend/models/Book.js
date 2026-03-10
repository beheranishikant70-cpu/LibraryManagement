const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title:           { type: String, required: true, trim: true },
  author:          { type: String, required: true, trim: true },
  isbn:            { type: String, required: true, unique: true, trim: true },
  category: {
    type: String,
    enum: ['Fiction','Non-Fiction','Science','Technology','History','Biography','Children','Mystery','Romance','Fantasy','Self-Help','Other'],
    default: 'Other'
  },
  description:     { type: String, default: '' },
  totalCopies:     { type: Number, required: true, min: 0, default: 1 },
  availableCopies: { type: Number, required: true, min: 0, default: 1 },
  coverImage:      { type: String, default: '' },
  publisher:       { type: String, default: '' },
  publishedYear:   { type: Number },
  language:        { type: String, default: 'English' },
  pages:           { type: Number },
}, { timestamps: true });

bookSchema.index({ title: 'text', author: 'text', isbn: 'text' });

module.exports = mongoose.model('Book', bookSchema);
