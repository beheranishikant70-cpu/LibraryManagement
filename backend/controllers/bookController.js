const Book   = require('../models/Book');
const Borrow = require('../models/Borrow');

// GET /api/books
const getBooks = async (req, res) => {
  try {
    const { search, category, available, page = 1, limit = 20 } = req.query;
    const query = {};
    if (search)    query.$text = { $search: search };
    if (category)  query.category = category;
    if (available === 'true') query.availableCopies = { $gt: 0 };

    const total = await Book.countDocuments(query);
    const books = await Book.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ books, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/books/:id
const getBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/books
const createBook = async (req, res) => {
  try {
    const { title, author, isbn, category, description, totalCopies, coverImage, publisher, publishedYear, language, pages } = req.body;
    if (!title || !author || !isbn) return res.status(400).json({ message: 'Title, author and ISBN are required' });

    if (await Book.findOne({ isbn })) return res.status(400).json({ message: 'ISBN already exists' });

    const copies = Number(totalCopies) || 1;
    const book = await Book.create({ title, author, isbn, category, description, totalCopies: copies, availableCopies: copies, coverImage: coverImage || '', publisher, publishedYear, language, pages });
    res.status(201).json(book);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// PUT /api/books/:id
const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const { totalCopies, ...rest } = req.body;
    if (totalCopies !== undefined) {
      const diff = Number(totalCopies) - book.totalCopies;
      rest.totalCopies     = Number(totalCopies);
      rest.availableCopies = Math.max(0, book.availableCopies + diff);
    }
    const updated = await Book.findByIdAndUpdate(req.params.id, rest, { new: true, runValidators: true });
    res.json(updated);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// DELETE /api/books/:id
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const active = await Borrow.countDocuments({ bookId: req.params.id, status: { $in: ['borrowed', 'overdue'] } });
    if (active > 0) return res.status(400).json({ message: 'Cannot delete book with active borrows' });

    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: 'Book deleted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getBooks, getBook, createBook, updateBook, deleteBook };
