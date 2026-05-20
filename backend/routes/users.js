const router = require('express').Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// GET all users (for assigning tasks / adding to projects)
router.get('/', auth, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort('name');
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET current user profile
router.get('/me', auth, async (req, res) => {
  res.json(req.user);
});

// PUT update role (admin only)
router.put('/:id/role', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin')
      return res.status(403).json({ message: 'Admins only' });
    const user = await User.findByIdAndUpdate(
      req.params.id, { role: req.body.role }, { new: true }
    ).select('-password');
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
