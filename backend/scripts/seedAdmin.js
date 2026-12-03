const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const Admin = require("../models/Admin");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

async function seedAdmin() {
  try {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      console.error("Please set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env");
      process.exit(1);
    }

    await connectDB();

    const existingAdmin = await Admin.findOne();
    if (existingAdmin) {
      console.log("Admin account already exists:", existingAdmin.email);
      await mongoose.connection.close();
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await Admin.create({
      email: email.trim().toLowerCase(),
      passwordHash: passwordHash,
    });

    console.log("Admin account created successfully for:", email);
    await mongoose.connection.close();
  } catch (error) {
    console.error("Error creating admin account:", error.message);
    process.exit(1);
  }
}

seedAdmin();
