const mongoose = require("mongoose");
const Task = require("../models/Task");

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);
const isNonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;

// GET /api/tasks - return all tasks (newest first)
const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

// POST /api/tasks - create a new task
const createTask = async (req, res, next) => {
  try {
    const { title } = req.body;

    if (!isNonEmptyString(title)) {
      return res.status(400).json({ error: "Title is required" });
    }

    const task = await Task.create({ title: title.trim() });
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

// PUT /api/tasks/:id - full update (title and/or completed)
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ error: "Invalid task id" });
    }

    const { title, completed } = req.body;
    const update = {};

    if (title !== undefined) {
      if (!isNonEmptyString(title)) {
        return res.status(400).json({ error: "Title must be a non-empty string" });
      }
      update.title = title.trim();
    }

    if (completed !== undefined) {
      if (typeof completed !== "boolean") {
        return res.status(400).json({ error: "completed must be a boolean" });
      }
      update.completed = completed;
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ error: "Provide title and/or completed" });
    }

    const task = await Task.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/tasks/:id/toggle - flip completed flag
const toggleTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ error: "Invalid task id" });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    task.completed = !task.completed;
    await task.save();

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id - delete a task by id
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ error: "Invalid task id" });
    }

    const task = await Task.findByIdAndDelete(id);

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.status(200).json({ message: "Task deleted", id });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, createTask, updateTask, toggleTask, deleteTask };
