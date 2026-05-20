const router = require('express').Router();
const auth = require('../middleware/auth');
const Task = require('../models/Task');
const Project = require('../models/Project');

// GET all tasks for user (dashboard)
router.get('/', auth, async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'admin') {
      const projects = await Project.find({
        $or: [{ owner: req.user._id }, { members: req.user._id }]
      }).select('_id');
      const pIds = projects.map(p => p._id);
      query = { $or: [{ project: { $in: pIds } }, { assignee: req.user._id }] };
    }
    const tasks = await Task.find(query)
      .populate('assignee', 'name email')
      .populate('createdBy', 'name email')
      .populate('project', 'name')
      .sort('-createdAt');
    res.json(tasks);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST create task
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, project, assignee, priority, dueDate } = req.body;
    if (!title || !project) return res.status(400).json({ message: 'Title and project required' });
    const task = await Task.create({
      title, description, project, assignee: assignee || null,
      createdBy: req.user._id, priority, dueDate: dueDate || null
    });
    await task.populate('assignee', 'name email');
    await task.populate('createdBy', 'name email');
    await task.populate('project', 'name');
    res.status(201).json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT update task
router.put('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Not found' });

    // Members can only update status of their own tasks
    if (req.user.role === 'member') {
      const allowed = ['status'];
      const keys = Object.keys(req.body);
      if (!keys.every(k => allowed.includes(k)))
        return res.status(403).json({ message: 'Members can only update status' });
    }

    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('assignee', 'name email')
      .populate('createdBy', 'name email')
      .populate('project', 'name');
    res.json(updated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE task (admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin')
      return res.status(403).json({ message: 'Admins only' });
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
