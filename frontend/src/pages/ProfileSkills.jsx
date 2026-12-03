import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { getProfile, updateProfile, getPhotoSrc } from "../services/api";

function ProfileSkills() {

  const [profile, setProfile] = useState({
    name: "",
    title: "",
    email: "",
    phone: "",
    location: "",
    bio: "",
    photoUrl: "/images/profile.jpg",
    github: "",
    linkedin: "",
  });

  const [skills, setSkills] = useState([]);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [photoError, setPhotoError] = useState("");

  const [skillName, setSkillName] = useState("");
  const [skillCategory, setSkillCategory] = useState("Frontend");
  const [skillLevel, setSkillLevel] = useState("Intermediate");
  const [editIndex, setEditIndex] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        const data = await getProfile();
        setProfile({
          name: data.name || "",
          title: data.title || "",
          email: data.email || "",
          phone: data.phone || "",
          location: data.location || "",
          bio: data.bio || "",
          photoUrl: data.photoUrl || "/images/profile.jpg",
          github: data.github || "",
          linkedin: data.linkedin || "",
        });
        setSkills(Array.isArray(data.skills) ? data.skills : []);
      } catch (err) {
        setError("Failed to load profile data.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  function handleChange(e) {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  }

  function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    const allowedExt = /\.(jpg|jpeg|png|webp)$/i;
    const maxSize = 5 * 1024 * 1024;

    if (!allowedTypes.includes(file.type) || !allowedExt.test(file.name)) {
      setSelectedPhoto(null);
      setPhotoPreview("");
      setPhotoError("Please select a JPG, JPEG, PNG, or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > maxSize) {
      setSelectedPhoto(null);
      setPhotoPreview("");
      setPhotoError("Image size must be 5 MB or less.");
      e.target.value = "";
      return;
    }

    setPhotoError("");
    setSelectedPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function saveToDatabase(updatedProfile, updatedSkills, successText, photoFile = null) {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("name", updatedProfile.name);
      formData.append("title", updatedProfile.title);
      formData.append("email", updatedProfile.email);
      formData.append("phone", updatedProfile.phone);
      formData.append("location", updatedProfile.location);
      formData.append("bio", updatedProfile.bio);
      formData.append("photoUrl", updatedProfile.photoUrl);
      formData.append("github", updatedProfile.github);
      formData.append("linkedin", updatedProfile.linkedin);
      formData.append("skills", JSON.stringify(updatedSkills));

      if (photoFile) {
        formData.append("photo", photoFile);
      }

      const data = await updateProfile(formData);

      setProfile((prev) => ({
        ...prev,
        photoUrl: data.profile.photoUrl || prev.photoUrl,
      }));
      setSkills(data.profile.skills || []);
      if (photoFile) {
        setSelectedPhoto(null);
        setPhotoPreview("");
      }
      setMessage(successText);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();

    if (!profile.name.trim() || !profile.title.trim()) {
      setError("Full Name and Designation are required.");
      return;
    }

    if (photoError) {
      setError(photoError);
      return;
    }

    await saveToDatabase(profile, skills, "Profile updated successfully!", selectedPhoto);
  }

  async function handleSkillSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const trimmedName = skillName.trim();
    if (!trimmedName) {
      setError("Skill name cannot be empty.");
      return;
    }

    const isDuplicate = skills.some(
      (item, index) =>
        index !== editIndex &&
        item.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (isDuplicate) {
      setError("This skill already exists.");
      return;
    }

    const newSkill = {
      name: trimmedName,
      category: skillCategory,
      level: skillLevel,
    };

    let updatedSkills;
    let successText;

    if (editIndex !== null) {
      updatedSkills = skills.map((item, index) =>
        index === editIndex ? newSkill : item
      );
      successText = "Skill updated successfully!";
    } else {
      updatedSkills = [...skills, newSkill];
      successText = "Skill added successfully!";
    }

    await saveToDatabase(profile, updatedSkills, successText);

    setSkillName("");
    setSkillCategory("Frontend");
    setSkillLevel("Intermediate");
    setEditIndex(null);
  }

  function handleEdit(index) {
    const selected = skills[index];
    setSkillName(selected.name);
    setSkillCategory(selected.category || "Frontend");
    setSkillLevel(selected.level || "Intermediate");
    setEditIndex(index);
    setError("");
    setMessage("");
  }

  function handleCancelEdit() {
    setSkillName("");
    setSkillCategory("Frontend");
    setSkillLevel("Intermediate");
    setEditIndex(null);
  }

  async function handleDelete(index) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${skills[index].name}"?`
    );
    if (!confirmed) return;

    const updatedSkills = skills.filter((_, i) => i !== index);
    if (editIndex === index) {
      handleCancelEdit();
    }

    await saveToDatabase(profile, updatedSkills, "Skill deleted successfully!");
  }

  return (
    <div className="admin-layout d-flex flex-column flex-lg-row min-vh-100">
      <Sidebar />

      <main className="admin-main flex-grow-1 p-4">
        <div className="container-fluid">

          <div className="pb-3 mb-4 border-bottom">
            <h2 className="fw-bold text-purple mb-1">Profile &amp; Skills</h2>
            <p className="text-muted small mb-0">
              Update your portfolio profile information and technical skills
            </p>
          </div>

          {message && (
            <div className="alert alert-success py-2 small" role="alert">
              <i className="bi bi-check-circle me-2"></i>
              {message}
            </div>
          )}

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              <i className="bi bi-exclamation-circle me-2"></i>
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-purple" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="row g-4">

              <div className="col-12">
                <div className="card portfolio-card p-3">
                  <div className="card-body">
                    <h5 className="fw-bold text-purple mb-3">
                      <i className="bi bi-person-lines-fill me-2"></i>
                      Profile Information
                    </h5>

                    <form onSubmit={handleSave}>
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label small fw-semibold">
                            Full Name *
                          </label>
                          <input
                            type="text"
                            name="name"
                            className="form-control login-input"
                            value={profile.name}
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label small fw-semibold">
                            Designation *
                          </label>
                          <input
                            type="text"
                            name="title"
                            className="form-control login-input"
                            value={profile.title}
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="col-md-4">
                          <label className="form-label small fw-semibold">
                            Email
                          </label>
                          <input
                            type="email"
                            name="email"
                            className="form-control login-input"
                            value={profile.email}
                            onChange={handleChange}
                          />
                        </div>

                        <div className="col-md-4">
                          <label className="form-label small fw-semibold">
                            Phone Number
                          </label>
                          <input
                            type="text"
                            name="phone"
                            className="form-control login-input"
                            value={profile.phone}
                            onChange={handleChange}
                          />
                        </div>

                        <div className="col-md-4">
                          <label className="form-label small fw-semibold">
                            Location
                          </label>
                          <input
                            type="text"
                            name="location"
                            className="form-control login-input"
                            value={profile.location}
                            onChange={handleChange}
                          />
                        </div>

                        <div className="col-md-4">
                          <label className="form-label small fw-semibold">
                            Upload Profile Photo
                          </label>
                          <div className="d-flex align-items-center gap-3">
                            <img
                              src={photoPreview || getPhotoSrc(profile.photoUrl)}
                              alt="Profile Preview"
                              className="rounded-circle border"
                              style={{
                                width: "48px",
                                height: "48px",
                                objectFit: "cover",
                                borderColor: "#6a0dad",
                              }}
                            />
                            <div className="flex-grow-1 overflow-hidden">
                              <label
                                htmlFor="profilePhotoInput"
                                className="btn btn-sm btn-outline-purple mb-1"
                              >
                                <i className="bi bi-image me-1"></i>
                                Choose Image
                              </label>
                              <input
                                id="profilePhotoInput"
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                className="d-none"
                                onChange={handlePhotoChange}
                              />
                              <div className="small text-muted text-truncate">
                                {selectedPhoto ? selectedPhoto.name : "No new image selected"}
                              </div>
                            </div>
                          </div>
                          {photoError ? (
                            <div className="text-danger small mt-1">{photoError}</div>
                          ) : (
                            <div className="text-muted small mt-1">
                              JPG, JPEG, PNG, WEBP (Max 5 MB)
                            </div>
                          )}
                        </div>

                        <div className="col-md-4">
                          <label className="form-label small fw-semibold">
                            GitHub URL
                          </label>
                          <input
                            type="url"
                            name="github"
                            className="form-control login-input"
                            value={profile.github}
                            onChange={handleChange}
                          />
                        </div>

                        <div className="col-md-4">
                          <label className="form-label small fw-semibold">
                            LinkedIn URL
                          </label>
                          <input
                            type="url"
                            name="linkedin"
                            className="form-control login-input"
                            value={profile.linkedin}
                            onChange={handleChange}
                          />
                        </div>

                        <div className="col-12">
                          <label className="form-label small fw-semibold">
                            About Me / Bio
                          </label>
                          <textarea
                            name="bio"
                            rows="3"
                            className="form-control login-input"
                            value={profile.bio}
                            onChange={handleChange}
                          ></textarea>
                        </div>

                        <div className="col-12 d-flex justify-content-end">
                          <button
                            type="submit"
                            className="btn btn-purple px-4"
                            disabled={saving}
                          >
                            <i className="bi bi-save me-2"></i>
                            {saving ? "Saving..." : "Update Profile"}
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>

              <div className="col-12">
                <div className="card portfolio-card p-3">
                  <div className="card-body">
                    <h5 className="fw-bold text-purple mb-3">
                      <i className="bi bi-lightning-charge-fill me-2"></i>
                      Manage Technical Skills
                    </h5>

                    <form onSubmit={handleSkillSubmit} className="mb-4">
                      <div className="row g-3 align-items-end">
                        <div className="col-md-4">
                          <label className="form-label small fw-semibold">
                            Skill Name *
                          </label>
                          <input
                            type="text"
                            className="form-control login-input"
                            placeholder="e.g., React.js"
                            value={skillName}
                            onChange={(e) => setSkillName(e.target.value)}
                          />
                        </div>

                        <div className="col-md-3">
                          <label className="form-label small fw-semibold">
                            Category
                          </label>
                          <select
                            className="form-select login-input"
                            value={skillCategory}
                            onChange={(e) => setSkillCategory(e.target.value)}
                          >
                            <option value="Frontend">Frontend</option>
                            <option value="Backend">Backend</option>
                            <option value="Database">Database</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div className="col-md-3">
                          <label className="form-label small fw-semibold">
                            Skill Level
                          </label>
                          <select
                            className="form-select login-input"
                            value={skillLevel}
                            onChange={(e) => setSkillLevel(e.target.value)}
                          >
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                          </select>
                        </div>

                        <div className="col-md-2 d-flex gap-2">
                          <button
                            type="submit"
                            className="btn btn-purple w-100"
                            disabled={saving}
                          >
                            {editIndex !== null ? "Update" : "Add Skill"}
                          </button>
                          {editIndex !== null && (
                            <button
                              type="button"
                              className="btn btn-outline-secondary"
                              onClick={handleCancelEdit}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </form>

                    <div className="table-responsive">
                      <table className="table align-middle mb-0">
                        <thead className="table-light">
                          <tr>
                            <th>Skill Name</th>
                            <th>Category</th>
                            <th>Level</th>
                            <th className="text-end">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {skills.length === 0 ? (
                            <tr>
                              <td
                                colSpan="4"
                                className="text-center text-muted py-4"
                              >
                                No skills added yet.
                              </td>
                            </tr>
                          ) : (
                            skills.map((skill, index) => (
                              <tr key={skill._id || index}>
                                <td className="fw-semibold text-dark">
                                  {skill.name}
                                </td>
                                <td>
                                  <span className="badge rounded-pill badge-purple-soft">
                                    {skill.category}
                                  </span>
                                </td>
                                <td>
                                  <span className="badge rounded-pill bg-light text-dark border">
                                    {skill.level}
                                  </span>
                                </td>
                                <td className="text-end">
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-purple me-2"
                                    onClick={() => handleEdit(index)}
                                  >
                                    <i className="bi bi-pencil me-1"></i>
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => handleDelete(index)}
                                  >
                                    <i className="bi bi-trash me-1"></i>
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default ProfileSkills;
