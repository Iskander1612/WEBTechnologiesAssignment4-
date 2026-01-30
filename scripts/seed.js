const mongoose = require("mongoose");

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

function randomAround(base, variance) {
  return +(base + (Math.random() - 0.5) * variance).toFixed(2);
}

async function seed() {
  await mongoose.connect(MONGODB_URI);

  const now = new Date();
  const start = new Date(now.getTime() - 1000 * 60 * 60 * 24 * 30);

  const docs = [];
  for (let i = 0; i < 720; i += 1) {
    const timestamp = new Date(start.getTime() + i * 60 * 60 * 1000);
    docs.push({
      timestamp,
      field1: randomAround(22, 6),
      field2: randomAround(55, 12),
      field3: randomAround(320, 80),
      field4: randomAround(75, 15)
    });
  }

  await Measurement.deleteMany({});
  await Measurement.insertMany(docs);

  console.log(`Inserted ${docs.length} measurements.`);
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
