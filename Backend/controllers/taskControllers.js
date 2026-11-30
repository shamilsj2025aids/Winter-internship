const Task = require('../models/Task');

const createTask = async (req, res, next) => {
  try {
    const { title, description, status } = req.body || {};
    const task = await Task.create({ title, description, status });

    res.status(201).json({ msg: 'task created', data: task });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const body = req.body || {};
    const updates = {};

    for (const field of ['title', 'description', 'status']) {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ msg: 'No task fields provided to update' });
    }

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      return res.status(404).json({ msg: 'task not found' });
    }

    res.status(200).json({ msg: 'task updated', data: task });
  } catch (error) {
    next(error);
  }
};

module.exports = { createTask, updateTask };
