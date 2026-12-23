const Task = require('../models/Task');
const mongoose = require('mongoose');

const ownerQuery = (req, id) => ({ _id: id, user: req.user._id });
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const validateBody = (body) => {
  if (!body.title?.trim()) return 'Title is required';
  if (body.title.length > 100) return 'Title cannot exceed 100 characters';
  if ((body.description || '').length > 1000)
    return 'Description cannot exceed 1000 characters';
  if (body.dueDate && Number.isNaN(Date.parse(body.dueDate)))
    return 'Due date must be valid';
  return null;
};
exports.getTasks = async (req, res, next) => {
  try {
    const query = { user: req.user._id };
    if (req.query.status && req.query.status !== 'All')
      query.status = req.query.status;
    if (req.query.search)
      query.$or = [
        { title: { $regex: escapeRegex(req.query.search), $options: 'i' } },
        {
          description: { $regex: escapeRegex(req.query.search), $options: 'i' },
        },
      ];
    res.json({
      success: true,
      tasks: await Task.find(query).sort({ createdAt: -1 }),
    });
  } catch (e) {
    next(e);
  }
};
exports.getTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res
        .status(400)
        .json({ success: false, message: 'Invalid task ID' });
    const task = await Task.findOne(ownerQuery(req, req.params.id));
    if (!task)
      return res
        .status(404)
        .json({ success: false, message: 'Task not found' });
    res.json({ success: true, task });
  } catch (e) {
    next(e);
  }
};
exports.createTask = async (req, res, next) => {
  try {
    const error = validateBody(req.body);
    if (error) return res.status(400).json({ success: false, message: error });
    const task = await Task.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, task });
  } catch (e) {
    next(e);
  }
};
exports.updateTask = async (req, res, next) => {
  try {
    const error = validateBody(req.body);
    if (error) return res.status(400).json({ success: false, message: error });
    // Only allow these fields to be updated
    const allowedUpdates = [
      'title',
      'description',
      'status',
      'priority',
      'dueDate',
    ];
    const updateBody = Object.keys(req.body).reduce((acc, key) => {
      if (allowedUpdates.includes(key)) acc[key] = req.body[key];
      return acc;
    }, {});
    const task = await Task.findOneAndUpdate(
      ownerQuery(req, req.params.id),
      { $set: updateBody },
      { returnDocument: 'after', runValidators: true }
    );
    if (!task)
      return res
        .status(404)
        .json({ success: false, message: 'Task not found' });
    res.json({ success: true, task });
  } catch (e) {
    next(e);
  }
};
exports.completeTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndUpdate(
      ownerQuery(req, req.params.id),
      { status: 'Completed' },
      { returnDocument: 'after' }
    );
    if (!task)
      return res
        .status(404)
        .json({ success: false, message: 'Task not found' });
    res.json({ success: true, task });
  } catch (e) {
    next(e);
  }
};
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete(ownerQuery(req, req.params.id));
    if (!task)
      return res
        .status(404)
        .json({ success: false, message: 'Task not found' });
    res.json({ success: true, message: 'Task deleted' });
  } catch (e) {
    next(e);
  }
};
