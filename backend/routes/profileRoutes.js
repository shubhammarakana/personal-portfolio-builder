const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const Profile = require("../models/Profile");
const verifyAdminToken = require("../middleware/authMiddleware");

const router = express.Router();

const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueName = `profile-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, uniqueName);
  },
});

const ALLOWED_EXT = [".jpg", ".jpeg", ".png", ".webp"];
const ALLOWED_MIME = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_EXT.includes(ext) && ALLOWED_MIME.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, JPEG, PNG, and WEBP images are allowed."));
    }
  },
});

function uploadProfilePhoto(req, res, next) {
  upload.single("photo")(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "Image size must be 5 MB or less." });
      }
      return res.status(400).json({ message: err.message || "Invalid image file." });
    }
    next();
  });
}

const ALLOWED_CATEGORIES = ["Frontend", "Backend", "Database", "Other"];
const ALLOWED_LEVELS = ["Beginner", "Intermediate", "Advanced"];

const sampleProfile = {
  name: "Shubham Marakana",
  title: "MCA Student | MERN Stack Developer",
  email: "shubham.marakana@example.com",
  phone: "+91 98765 43210",
  location: "Gujarat, India",
  bio: "Hello! I am Shubham Marakana, currently pursuing my Master of Computer Applications (MCA). I enjoy learning web technologies and building clean, user-friendly full-stack applications using MongoDB, Express.js, React.js, and Node.js.",
  photoUrl: "/images/profile.jpg",
  resumeUrl: "#",
  github: "https://github.com/shubhammarakana",
  linkedin: "https://linkedin.com/in/shubhammarakana",
  skills: [
    { name: "HTML", category: "Frontend", level: "Advanced" },
    { name: "CSS", category: "Frontend", level: "Advanced" },
    { name: "JavaScript", category: "Frontend", level: "Intermediate" },
    { name: "React.js", category: "Frontend", level: "Intermediate" },
    { name: "Node.js", category: "Backend", level: "Intermediate" },
    { name: "Express.js", category: "Backend", level: "Intermediate" },
    { name: "MongoDB", category: "Database", level: "Intermediate" },
  ],
};

async function getOrCreateProfile() {
  const rawDoc = await Profile.collection.findOne();

  if (!rawDoc) {
    return await Profile.create(sampleProfile);
  }

  const hasOldSkillFormat =
    Array.isArray(rawDoc.skills) &&
    rawDoc.skills.some((item) => typeof item === "string");

  if (!rawDoc.title || hasOldSkillFormat) {
    const convertedSkills = (rawDoc.skills || []).map((item) => {
      if (typeof item === "string") {
        let category = "Other";
        if (["HTML", "CSS", "JavaScript", "React.js"].includes(item)) {
          category = "Frontend";
        } else if (["Node.js", "Express.js"].includes(item)) {
          category = "Backend";
        } else if (item === "MongoDB") {
          category = "Database";
        }
        return { name: item, category, level: "Intermediate" };
      }
      return item;
    });

    await Profile.collection.replaceOne(
      { _id: rawDoc._id },
      {
        name: rawDoc.name || sampleProfile.name,
        title: rawDoc.title || rawDoc.designation || sampleProfile.title,
        email: rawDoc.email || sampleProfile.email,
        phone: rawDoc.phone || sampleProfile.phone,
        location: rawDoc.location || sampleProfile.location,
        bio: rawDoc.bio || rawDoc.about || sampleProfile.bio,
        photoUrl: rawDoc.photoUrl || rawDoc.photo || sampleProfile.photoUrl,
        resumeUrl: rawDoc.resumeUrl || "#",
        github: rawDoc.github || "",
        linkedin: rawDoc.linkedin || "",
        skills: convertedSkills,
      }
    );
  }

  return await Profile.findOne();
}

router.get("/", async (req, res) => {
  try {
    const profile = await getOrCreateProfile();
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: "Failed to load profile data" });
  }
});

router.put("/", verifyAdminToken, uploadProfilePhoto, async (req, res) => {
  try {
    const {
      name,
      title,
      email,
      phone,
      location,
      bio,
      photoUrl,
      github,
      linkedin,
      skills,
    } = req.body;

    if (!name || !name.trim() || !title || !title.trim()) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res
        .status(400)
        .json({ message: "Full Name and Designation are required." });
    }

    let parsedSkills = skills;
    if (typeof skills === "string") {
      try {
        parsedSkills = JSON.parse(skills);
      } catch {
        if (req.file) fs.unlink(req.file.path, () => {});
        return res.status(400).json({ message: "Invalid skills format." });
      }
    }

    const cleanedSkills = [];
    const seenNames = new Set();

    if (Array.isArray(parsedSkills)) {
      for (const skill of parsedSkills) {
        const skillName = skill && skill.name ? String(skill.name).trim() : "";
        if (!skillName) {
          if (req.file) fs.unlink(req.file.path, () => {});
          return res
            .status(400)
            .json({ message: "Skill name cannot be empty." });
        }

        const lowerName = skillName.toLowerCase();
        if (seenNames.has(lowerName)) {
          if (req.file) fs.unlink(req.file.path, () => {});
          return res
            .status(400)
            .json({ message: `Duplicate skill name: ${skillName}` });
        }
        seenNames.add(lowerName);

        const category = ALLOWED_CATEGORIES.includes(skill.category)
          ? skill.category
          : "Other";
        const level = ALLOWED_LEVELS.includes(skill.level)
          ? skill.level
          : "Intermediate";

        cleanedSkills.push({
          name: skillName,
          category: category,
          level: level,
        });
      }
    }

    let profile = await getOrCreateProfile();
    const nextPhotoUrl = req.file
      ? `/uploads/${req.file.filename}`
      : photoUrl
      ? String(photoUrl).trim()
      : profile.photoUrl || "/images/profile.jpg";

    const updatedFields = {
      name: name.trim(),
      title: title.trim(),
      email: email ? String(email).trim() : "",
      phone: phone ? String(phone).trim() : "",
      location: location ? String(location).trim() : "",
      bio: bio ? String(bio).trim() : "",
      photoUrl: nextPhotoUrl,
      github: github ? String(github).trim() : "",
      linkedin: linkedin ? String(linkedin).trim() : "",
      skills: cleanedSkills,
    };

    profile = await Profile.findByIdAndUpdate(profile._id, updatedFields, {
      new: true,
      runValidators: true,
    });

    res.json({
      message: "Profile updated successfully",
      profile: profile,
    });
  } catch (error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    res.status(500).json({ message: "Failed to update profile data" });
  }
});

module.exports = router;
