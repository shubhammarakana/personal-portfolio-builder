const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const Admin = require("../models/Admin");
const verifyAdminToken = require("../middleware/authMiddleware");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: "Too many login attempts. Please try again later." },
});

router.post("/login", loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes("@")) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    const admin = await Admin.findOne({ email: cleanEmail });
    if (!admin) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isPasswordMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isPasswordMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign(
      {
        id: admin._id,
        email: admin.email,
        tokenVersion: admin.tokenVersion || 0,
      },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    res.json({
      message: "Login successful",
      token: token,
      admin: {
        id: admin._id,
        email: admin.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error during login." });
  }
});

router.get("/verify", verifyAdminToken, (req, res) => {
  res.json({
    valid: true,
    admin: req.admin,
  });
});

router.put("/update-email", verifyAdminToken, async (req, res) => {
  try {
    const { currentEmail, newEmail, currentPassword } = req.body;

    if (!currentEmail || !newEmail || !currentPassword) {
      return res
        .status(400)
        .json({ message: "All fields are required." });
    }

    const cleanCurrent = currentEmail.trim().toLowerCase();
    const cleanNew = newEmail.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanNew)) {
      return res
        .status(400)
        .json({ message: "Please enter a valid new email address." });
    }

    const admin = await Admin.findById(req.admin.id);
    if (!admin) {
      return res.status(404).json({ message: "Admin account not found." });
    }

    if (cleanCurrent !== admin.email) {
      return res
        .status(400)
        .json({ message: "Current email does not match your account." });
    }

    if (cleanNew === admin.email) {
      return res
        .status(400)
        .json({ message: "New email must be different from current email." });
    }

    const isMatch = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    admin.email = cleanNew;
    admin.tokenVersion = (admin.tokenVersion || 0) + 1;
    await admin.save();

    res.json({
      message: "Email updated successfully. Please log in with your new email.",
      admin: {
        id: admin._id,
        email: admin.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update email." });
  }
});

router.put("/change-password", verifyAdminToken, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res
        .status(400)
        .json({ message: "All password fields are required." });
    }

    if (newPassword.length < 8) {
      return res
        .status(400)
        .json({ message: "New password must be at least 8 characters long." });
    }

    if (newPassword !== confirmPassword) {
      return res
        .status(400)
        .json({ message: "New password and confirm password do not match." });
    }

    const admin = await Admin.findById(req.admin.id);
    if (!admin) {
      return res.status(404).json({ message: "Admin account not found." });
    }

    const isMatch = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    admin.passwordHash = await bcrypt.hash(newPassword, 10);
    admin.tokenVersion = (admin.tokenVersion || 0) + 1;
    await admin.save();

    res.json({
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to change password." });
  }
});

module.exports = router;
