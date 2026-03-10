const Book   = require('../models/Book');
const User   = require('../models/User');
const Borrow = require('../models/Borrow');

// GET /api/analytics/dashboard
const getDashboardStats = async (req, res) => {
  try {
    await Borrow.updateMany({ status: 'borrowed', dueDate: { $lt: new Date() } }, { $set: { status: 'overdue' } });

    const [totalBooks, totalUsers, borrowedBooks, overdueBooks] = await Promise.all([
      Book.countDocuments(),
      User.countDocuments(),
      Borrow.countDocuments({ status: 'borrowed' }),
      Borrow.countDocuments({ status: 'overdue' }),
    ]);

    // Monthly activity — last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyActivity = await Borrow.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, borrows: { $sum: 1 }, returns: { $sum: { $cond: [{ $eq: ['$status', 'returned'] }, 1, 0] } } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Category distribution
    const categoryStats = await Book.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Top borrowed books
    const topBooks = await Borrow.aggregate([
      { $group: { _id: '$bookId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'books', localField: '_id', foreignField: '_id', as: 'book' } },
      { $unwind: '$book' },
      { $project: { title: '$book.title', author: '$book.author', count: 1 } },
    ]);

    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const chartData = monthlyActivity.map(m => ({
      month: months[m._id.month - 1],
      borrows: m.borrows,
      returns: m.returns,
    }));

    res.json({
      stats: { totalBooks, totalUsers, borrowedBooks, overdueBooks },
      monthlyActivity: chartData,
      categoryStats: categoryStats.map(c => ({ name: c._id || 'Other', value: c.count })),
      topBooks,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getDashboardStats };
