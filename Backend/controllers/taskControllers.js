const Task = require('../models/Task');

const taskFields = ['title', 'description', 'status'];

const pickFields = (body, fields) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {};
  }

  return fields.reduce((result, field) => {
    if (body[field] !== undefined) {
      result[field] = body[field];
    }
    return result;
  }, {});
};

const listTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.status(200).json({ data: tasks });
  } catch (error) {
    next(error);
  }
};

const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    return res.status(200).json({ data: task });
  } catch (error) {
    return next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const task = await Task.create(pickFields(req.body, taskFields));
    res.status(201).json({ data: task });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const updates = pickFields(req.body, taskFields);
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No task fields provided to update' });
    }

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
      strict: 'throw',
    });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    return res.status(200).json({ data: task });
  } catch (error) {
    return next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    return res.status(200).json({ message: 'Task deleted' });
  } catch (error) {
    return next(error);
  }
};

module.exports = { listTasks, getTask, createTask, updateTask, deleteTask };
