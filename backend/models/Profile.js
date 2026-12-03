const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    enum: ["Frontend", "Backend", "Database", "Other"],
    default: "Other",
  },
  level: {
    type: String,
    enum: ["Beginner", "Intermediate", "Advanced"],
    default: "Intermediate",
  },
});

const profileSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    default: "",
    trim: true,
  },
  phone: {
    type: String,
    default: "",
    trim: true,
  },
  location: {
    type: String,
    default: "",
    trim: true,
  },
  bio: {
    type: String,
    default: "",
    trim: true,
  },
  photoUrl: {
    type: String,
    default: "/images/profile.jpg",
    trim: true,
  },
  resumeUrl: {
    type: String,
    default: "#",
    trim: true,
  },
  github: {
    type: String,
    default: "",
    trim: true,
  },
  linkedin: {
    type: String,
    default: "",
    trim: true,
  },
  skills: {
    type: [skillSchema],
    default: [],
  },
});

const Profile = mongoose.model("Profile", profileSchema);

module.exports = Profile;
