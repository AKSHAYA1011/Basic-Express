const express = require('express');
const router = express.Router();
const User = require('../models/User');

function checkRolePermission(role, method) {
  if (role === 'Admin') return true;
  if (role === 'Member') return method !== 'DELETE';
  if (role === 'Guest') return method === 'GET';
  return false;
}

router.get('/:name', (req, res) => {
  const { name } = req.params;
  res.send(`Hello, ${name}!`);
});

router.get('/', async (req, res) => {
  try {
    const users = await User.find({});
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

router.get('/id/:userId', async (req, res) => {
  try {
    const user = await User.findOne({ userId: req.params.userId });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get user' });
  }
});

router.post('/', async (req, res) => {
  const { userId, name, role } = req.body;
  if (!userId || !name || !role) return res.status(400).json({ error: 'userId, name and role required' });
  if (!['Admin', 'Member', 'Guest'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
  if (!checkRolePermission(role, 'POST')) return res.status(403).json({ error: 'Access denied to create user' });

  try {
    const user = new User({ userId, name, role });
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: 'userId must be unique' });
    res.status(500).json({ error: 'Failed to create user' });
  }
});

router.delete('/:userId', async (req, res) => {
  const { role } = req.body;
  if (!role || role !== 'Admin') return res.status(403).json({ error: 'Only Admin can delete users' });

  try {
    const deleted = await User.findOneAndDelete({ userId: req.params.userId });
    if (!deleted) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

module.exports = router;
