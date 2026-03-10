const User   = require('../models/User');
const Borrow = require('../models/Borrow');

// GET /api/users
const getUsers = async (req, res) => {
  try {
    const { search, role, page = 1, limit = 20 } = req.query;
    const query = {};
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
    if (role)   query.role = role;

    const total = await User.countDocuments(query);
    const users = await User.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));

    const usersWithStats = await Promise.all(users.map(async (u) => {
      const [borrowCount, activeBorrows] = await Promise.all([
        Borrow.countDocuments({ userId: u._id }),
        Borrow.countDocuments({ userId: u._id, status: { $in: ['borrowed', 'overdue'] } }),
      ]);
      return { ...u.toObject(), borrowCount, activeBorrows };
    }));

    res.json({ users: usersWithStats, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/users/:id
const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const borrows = await Borrow.find({ userId: req.params.id }).populate('bookId', 'title author coverImage').sort({ createdAt: -1 });
    res.json({ user, borrows });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/users
const createUser = async (req, res) => {
  try {
    const { name, email, role, phone, address } = req.body;
    if (!name || !email) return res.status(400).json({ message: 'Name and email are required' });
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already exists' });
    const user = await User.create({ name, email, role: role || 'member', phone, address });
    res.status(201).json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// PUT /api/users/:id
const updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// DELETE /api/users/:id
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const active = await Borrow.countDocuments({ userId: req.params.id, status: { $in: ['borrowed', 'overdue'] } });
    if (active > 0) return res.status(400).json({ message: 'User has active borrows — cannot delete' });
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// PUT /api/users/:id/toggle-status
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = { getUsers, getUser, createUser, updateUser, deleteUser, toggleUserStatus };
