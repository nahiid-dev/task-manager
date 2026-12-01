require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const tasksRouter = require("./routes/tasks");

const app = express();
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));
app.use("/tasks", tasksRouter);

// مدیریت خطا (یک جا برای همه)
app.use((err, req, res, next) => {
  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: "خطای سرور" });
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    console.log("Mongo connected");
    app.listen(PORT, "0.0.0.0", () => console.log(`Server on ${PORT}`));
  })
  .catch((err) => {
    console.error("Mongo connection failed:", err.message);
    process.exit(1);
  });