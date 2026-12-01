const express = require("express");
const mongoose = require("mongoose");
const Task = require("../models/Task");

const router = express.Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// اگر id معتبر نبود، قبل از رسیدن به دیتابیس رد می‌کنیم
router.param("id", (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "شناسه نامعتبر است" });
  }
  next();
});

// لیست + فیلتر + جستجو
router.get("/", async (req, res, next) => {
  try {
    const { status, priority, search } = req.query;
    const filter = {};
    if (status) filter.status = String(status);
    if (priority) filter.priority = String(priority);
    if (search) {
      filter.title = { $regex: escapeRegex(String(search)), $options: "i" };
    }
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

// ساخت
router.post("/", async (req, res, next) => {
  try {
    const task = await Task.create(req.body);
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

// ویرایش
router.put("/:id", async (req, res, next) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!task) return res.status(404).json({ error: "تسک پیدا نشد" });
    res.json(task);
  } catch (err) {
    next(err);
  }
});

// حذف
router.delete("/:id", async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ error: "تسک پیدا نشد" });
    res.json({ message: "حذف شد" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;