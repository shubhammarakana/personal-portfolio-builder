const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  technologies: {
    type: [String],
    default: [],
  },
  imageUrl: {
    type: String,
    default: "",
    trim: true,
  },
  githubUrl: {
    type: String,
    default: "",
    trim: true,
  },
  liveUrl: {
    type: String,
    default: "",
    trim: true,
  },
});

const Project = mongoose.model("Project", projectSchema);

module.exports = Project;
