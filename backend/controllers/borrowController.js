const Borrow = require('../models/Borrow');
const Book   = require('../models/Book');
const User   = require('../models/User');

// Refresh overdue statuses
const refreshOverdue = () =>
  Borrow.updateMany({ status: 'borrowed', dueDate: { $lt: new Date() } }, { $set: { status: 'overdue' } });

// GET /api/borrow
const getBorrows = async (req, res) => {
  try {
    await refreshOverdue();
    const { status, userId, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (userId) query.userId = userId;

    const total = await Borrow.countDocuments(query);
    const borrows = await Borrow.find(query)
      .populate('userId', 'name email')
      .populate('bookId', 'title author coverImage isbn category')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ borrows, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/borrow  — body: { userId, bookId, dueDate? }
const borrowBook = async (req, res) => {
  try {
    const { userId, bookId, dueDate } = req.body;
    if (!userId || !bookId) return res.status(400).json({ message: 'userId and bookId are required' });

    const [user, book] = await Promise.all([User.findById(userId), Book.findById(bookId)]);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (book.availableCopies <= 0) return res.status(400).json({ message: 'No copies available' });

    const already = await Borrow.findOne({ userId, bookId, status: { $in: ['borrowed', 'overdue'] } });
    if (already) return res.status(400).json({ message: 'User already has this book borrowed' });

    const active = await Borrow.countDocuments({ userId, status: { $in: ['borrowed', 'overdue'] } });
    if (active >= 5) return res.status(400).json({ message: 'User already has 5 books borrowed (max limit)' });

    const due = dueDate ? new Date(dueDate) : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    const borrow = await Borrow.create({ userId, bookId, dueDate: due });

    book.availableCopies -= 1;
    await book.save();

    const populated = await Borrow.findById(borrow._id)
      .populate('userId', 'name email')
      .populate('bookId', 'title author coverImage isbn');

    res.status(201).json(populated);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// PUT /api/borrow/return/:id
const returnBook = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) return res.status(404).json({ message: 'Borrow record not found' });
    if (borrow.status === 'returned') return res.status(400).json({ message: 'Book already returned' });

    borrow.returnDate = new Date();
    borrow.status     = 'returned';

    if (borrow.dueDate < borrow.returnDate) {
      const daysOverdue = Math.floor((borrow.returnDate - borrow.dueDate) / (1000 * 60 * 60 * 24));
      borrow.fine = daysOverdue * 1; // $1 per day
    }
    await borrow.save();

    const book = await Book.findById(borrow.bookId);
    if (book) { book.availableCopies += 1; await book.save(); }

    const populated = await Borrow.findById(borrow._id)
      .populate('userId', 'name email')
      .populate('bookId', 'title author coverImage');

    res.json(populated);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/borrow/stats?userId=xxx
const getStats = async (req, res) => {
  try {
    await refreshOverdue();
    const { userId } = req.query;
    const query = userId ? { userId } : {};
    const [total, active, overdue, returned] = await Promise.all([
      Borrow.countDocuments(query),
      Borrow.countDocuments({ ...query, status: 'borrowed' }),
      Borrow.countDocuments({ ...query, status: 'overdue' }),
      Borrow.countDocuments({ ...query, status: 'returned' }),
    ]);
    res.json({ total, active, overdue, returned });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getBorrows, borrowBook, returnBook, getStats };
