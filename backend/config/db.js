const mongoose = require("mongoose");

async function connectDB() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!mongoUri || !mongoUri.trim()) {
    console.error(
      "MongoDB connection failed: MONGO_URI environment variable is missing. Set MONGO_URI in backend/.env or Render Environment Variables."
    );
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri.trim());
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

module.exports = connectDB;
