const express = require("express");
const mongoose = require("mongoose");
const Education = require("../models/Education");
const verifyAdminToken = require("../middleware/authMiddleware");

const router = express.Router();

function validateEducationInput(body) {
  const { degree, institution, startYear, endYear } = body;

  if (!degree || !String(degree).trim() || !institution || !String(institution).trim()) {
    return "Degree and College / University are required.";
  }

  const start = Number(startYear);
  const end = Number(endYear);

  if (!startYear || !endYear || Number.isNaN(start) || Number.isNaN(end)) {
    return "Valid Start Year and End Year are required.";
  }

  if (end < start) {
    return "End Year cannot be earlier than Start Year.";
  }

  return null;
}

async function migrateOldEducationIfNeeded() {
  const oldDocs = await Education.collection
    .find({ institution: { $exists: false } })
    .toArray();

  for (const doc of oldDocs) {
    await Education.collection.replaceOne(
      { _id: doc._id },
      {
        degree: doc.degree || "",
        institution: doc.institution || doc.college || "",
        startYear: Number(doc.startYear) || 2020,
        endYear: Number(doc.endYear) || 2024,
        grade: doc.grade || doc.percentage || "",
        description: doc.description || "",
      }
    );
  }
}

router.get("/", async (req, res) => {
  try {
    await migrateOldEducationIfNeeded();
    const education = await Education.find().sort({ startYear: -1 });
    res.json(education);
  } catch (error) {
    res.status(500).json({ message: "Failed to load education records" });
  }
});

router.post("/", verifyAdminToken, async (req, res) => {
  try {
    const validationError = validateEducationInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const { degree, institution, startYear, endYear, grade, description } = req.body;

    const record = await Education.create({
      degree: String(degree).trim(),
      institution: String(institution).trim(),
      startYear: Number(startYear),
      endYear: Number(endYear),
      grade: grade ? String(grade).trim() : "",
      description: description ? String(description).trim() : "",
    });

    res.status(201).json({
      message: "Education record added successfully",
      education: record,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to add education record" });
  }
});

router.put("/:id", verifyAdminToken, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid education record ID." });
    }

    const validationError = validateEducationInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const { degree, institution, startYear, endYear, grade, description } = req.body;

    const updatedRecord = await Education.findByIdAndUpdate(
      req.params.id,
      {
        degree: String(degree).trim(),
        institution: String(institution).trim(),
        startYear: Number(startYear),
        endYear: Number(endYear),
        grade: grade ? String(grade).trim() : "",
        description: description ? String(description).trim() : "",
      },
      { new: true, runValidators: true }
    );

    if (!updatedRecord) {
      return res.status(404).json({ message: "Education record not found." });
    }

    res.json({
      message: "Education record updated successfully",
      education: updatedRecord,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update education record" });
  }
});

router.delete("/:id", verifyAdminToken, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid education record ID." });
    }

    const deletedRecord = await Education.findByIdAndDelete(req.params.id);

    if (!deletedRecord) {
      return res.status(404).json({ message: "Education record not found." });
    }

    res.json({ message: "Education record deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete education record" });
  }
});

module.exports = router;
