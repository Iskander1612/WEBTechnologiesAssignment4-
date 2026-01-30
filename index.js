const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/analytics_db";

const measurementSchema = new mongoose.Schema(
  {
    timestamp: { type: Date, required: true, index: true },
    field1: { type: Number, required: true },
    field2: { type: Number, required: true },
    field3: { type: Number, required: true },
    field4: { type: Number }
  },
  { versionKey: false }
);

const Measurement = mongoose.model("Measurement", measurementSchema);
const ALLOWED_FIELDS = ["field1", "field2", "field3", "field4"];

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function parseDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function f xbuildDateFilter(startDate, endDate) {
  const filter = {};
  if (startDate) filter.$gte = startDate;
  if (endDate) filter.$lte = endDate;
  return Object.keys(filter).length ? filter : null;
}

app.get("/api/fields", (req, res) => {
  res.json({ fields: ALLOWED_FIELDS });
});

app.get("/api/measurements", async (req, res) => {
  try {
    const { field, start_date: startDateStr, end_date: endDateStr } = req.query;

    if (!field || !ALLOWED_FIELDS.includes(field)) {
      return res.status(400).json({
        error: "Invalid or missing field. Choose one of: field1, field2, field3, field4."
      });
    }

    const startDate = parseDate(startDateStr);
    const endDate = parseDate(endDateStr);

    if ((startDateStr && !startDate) || (endDateStr && !endDate)) {
      return res.status(400).json({
        error: "Invalid date format. Use YYYY-MM-DD or ISO 8601."
      });
    }

    const dateFilter = buildDateFilter(startDate, endDate);
    const query = dateFilter ? { timestamp: dateFilter } : {};

    const measurements = await Measurement.find(query)
      .select({ timestamp: 1, [field]: 1, _id: 0 })
      .sort({ timestamp: 1 })
      .lean();

    if (!measurements.length) {
      return res.status(404).json({
        error: "No data found for the specified range.",
        count: 0
      });
    }

    res.json(measurements);
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
});

app.get("/api/measurements/metrics", async (req, res) => {
  try {
    const { field, start_date: startDateStr, end_date: endDateStr } = req.query;

    if (!field || !ALLOWED_FIELDS.includes(field)) {
      return res.status(400).json({
        error: "Invalid or missing field. Choose one of: field1, field2, field3, field4."
      });
    }

    const startDate = parseDate(startDateStr);
    const endDate = parseDate(endDateStr);

    if ((startDateStr && !startDate) || (endDateStr && !endDate)) {
      return res.status(400).json({
        error: "Invalid date format. Use YYYY-MM-DD or ISO 8601."
      });
    }

    const dateFilter = buildDateFilter(startDate, endDate);
    const matchStage = dateFilter ? { timestamp: dateFilter } : {};

    const results = await Measurement.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          avg: { $avg: `$${field}` },
          min: { $min: `$${field}` },
          max: { $max: `$${field}` },
          stdDev: { $stdDevPop: `$${field}` },
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          avg: { $round: ["$avg", 3] },
          min: { $round: ["$min", 3] },
          max: { $round: ["$max", 3] },
          stdDev: { $round: ["$stdDev", 3] },
          count: 1
        }
      }
    ]);

    if (!results.length) {
      return res.status(404).json({
        error: "No data found for the specified range.",
        count: 0
      });
    }

    res.json(results[0]);
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to connect to MongoDB:", error.message);
    process.exit(1);
  });
