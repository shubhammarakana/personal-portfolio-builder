const express = require("express");
const mongoose = require("mongoose");
const Project = require("../models/Project");
const verifyAdminToken = require("../middleware/authMiddleware");

const router = express.Router();

function parseTechnologies(input) {
  if (Array.isArray(input)) {
    return input.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof input === "string") {
    return input
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

async function migrateOldProjectsIfNeeded() {
  const oldDocs = await Project.collection.find({ title: { $exists: false } }).toArray();
  for (const doc of oldDocs) {
    await Project.collection.replaceOne(
      { _id: doc._id },
      {
        title: doc.name || "Untitled Project",
        description: doc.description || "",
        technologies: Array.isArray(doc.technologies) ? doc.technologies : [],
        imageUrl: doc.imageUrl || "",
        githubUrl: doc.githubUrl || doc.githubLink || "",
        liveUrl: doc.liveUrl || doc.liveLink || "",
      }
    );
  }
}

router.get("/", async (req, res) => {
  try {
    await migrateOldProjectsIfNeeded();
    const projects = await Project.find();
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: "Failed to load projects" });
  }
});

router.post("/", verifyAdminToken, async (req, res) => {
  try {
    const { title, description, technologies, imageUrl, githubUrl, liveUrl } = req.body;

    if (!title || !title.trim() || !description || !description.trim()) {
      return res
        .status(400)
        .json({ message: "Project Title and Description are required." });
    }

    const project = await Project.create({
      title: title.trim(),
      description: description.trim(),
      technologies: parseTechnologies(technologies),
      imageUrl: imageUrl ? String(imageUrl).trim() : "",
      githubUrl: githubUrl ? String(githubUrl).trim() : "",
      liveUrl: liveUrl ? String(liveUrl).trim() : "",
    });

    res.status(201).json({
      message: "Project added successfully",
      project: project,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to add project" });
  }
});

router.put("/:id", verifyAdminToken, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const { title, description, technologies, imageUrl, githubUrl, liveUrl } = req.body;

    if (!title || !title.trim() || !description || !description.trim()) {
      return res
        .status(400)
        .json({ message: "Project Title and Description are required." });
    }

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      {
        title: title.trim(),
        description: description.trim(),
        technologies: parseTechnologies(technologies),
        imageUrl: imageUrl ? String(imageUrl).trim() : "",
        githubUrl: githubUrl ? String(githubUrl).trim() : "",
        liveUrl: liveUrl ? String(liveUrl).trim() : "",
      },
      { new: true, runValidators: true }
    );

    if (!updatedProject) {
      return res.status(404).json({ message: "Project not found." });
    }

    res.json({
      message: "Project updated successfully",
      project: updatedProject,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update project" });
  }
});

router.delete("/:id", verifyAdminToken, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const deletedProject = await Project.findByIdAndDelete(req.params.id);

    if (!deletedProject) {
      return res.status(404).json({ message: "Project not found." });
    }

    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete project" });
  }
});

module.exports = router;
