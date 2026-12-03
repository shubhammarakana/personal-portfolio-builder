import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import {
  getEducation,
  createEducation,
  updateEducation,
  deleteEducation,
} from "../services/api";

const emptyForm = {
  degree: "",
  institution: "",
  startYear: "",
  endYear: "",
  grade: "",
  description: "",
};

function Education() {
  const [educationList, setEducationList] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function fetchEducation() {
    try {
      setLoading(true);
      const data = await getEducation();
      setEducationList(Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Failed to load education records from the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchEducation();
  }, []);

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  function handleCancel() {
    setFormData(emptyForm);
    setEditingId(null);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (
      !formData.degree.trim() ||
      !formData.institution.trim() ||
      !formData.startYear ||
      !formData.endYear
    ) {
      setError("Degree, College / University, Start Year, and End Year are required.");
      return;
    }

    const start = Number(formData.startYear);
    const end = Number(formData.endYear);

    if (end < start) {
      setError("End Year cannot be earlier than Start Year.");
      return;
    }

    const payload = {
      degree: formData.degree.trim(),
      institution: formData.institution.trim(),
      startYear: start,
      endYear: end,
      grade: formData.grade.trim(),
      description: formData.description.trim(),
    };

    try {
      setSaving(true);
      if (editingId) {
        await updateEducation(editingId, payload);
        setMessage("Education record updated successfully!");
      } else {
        await createEducation(payload);
        setMessage("Education record added successfully!");
      }

      setFormData(emptyForm);
      setEditingId(null);
      await fetchEducation();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save education record.");
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(record) {
    setFormData({
      degree: record.degree || "",
      institution: record.institution || "",
      startYear: record.startYear || "",
      endYear: record.endYear || "",
      grade: record.grade || "",
      description: record.description || "",
    });
    setEditingId(record._id);
    setMessage("");
    setError("");
  }

  async function handleDelete(record) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${record.degree}"?`
    );
    if (!confirmed) return;

    try {
      setError("");
      setMessage("");
      await deleteEducation(record._id);
      setMessage("Education record deleted successfully!");

      if (editingId === record._id) {
        handleCancel();
      }
      await fetchEducation();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete education record.");
    }
  }

  const filteredEducation = educationList.filter((record) => {
    const query = searchText.toLowerCase();
    const degreeMatch = (record.degree || "").toLowerCase().includes(query);
    const institutionMatch = (record.institution || "")
      .toLowerCase()
      .includes(query);
    return degreeMatch || institutionMatch;
  });

  return (
    <div className="admin-layout d-flex flex-column flex-lg-row min-vh-100">
      <Sidebar />

      <main className="admin-main flex-grow-1 p-4">
        <div className="container-fluid">

          <div className="pb-3 mb-4 border-bottom">
            <h2 className="fw-bold text-purple mb-1">Education Management</h2>
            <p className="text-muted small mb-0">
              Add, edit, search, and manage your academic qualifications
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

          <div className="row g-4">

            <div className="col-lg-4">
              <div className="card portfolio-card p-3">
                <div className="card-body">
                  <h5 className="fw-bold text-purple mb-3">
                    <i className="bi bi-mortarboard-fill me-2"></i>
                    {editingId ? "Edit Education" : "Add Education"}
                  </h5>

                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        Degree / Course *
                      </label>
                      <input
                        type="text"
                        name="degree"
                        className="form-control login-input"
                        placeholder="e.g., Master of Computer Applications (MCA)"
                        value={formData.degree}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        College / University *
                      </label>
                      <input
                        type="text"
                        name="institution"
                        className="form-control login-input"
                        placeholder="e.g., Gujarat Technological University"
                        value={formData.institution}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="row g-2 mb-3">
                      <div className="col-6">
                        <label className="form-label small fw-semibold">
                          Start Year *
                        </label>
                        <input
                          type="number"
                          name="startYear"
                          className="form-control login-input"
                          placeholder="2024"
                          value={formData.startYear}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="col-6">
                        <label className="form-label small fw-semibold">
                          End Year *
                        </label>
                        <input
                          type="number"
                          name="endYear"
                          className="form-control login-input"
                          placeholder="2026"
                          value={formData.endYear}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        Percentage / CGPA (optional)
                      </label>
                      <input
                        type="text"
                        name="grade"
                        className="form-control login-input"
                        placeholder="e.g., 8.5 CGPA or 82%"
                        value={formData.grade}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="mb-4">
                      <label className="form-label small fw-semibold">
                        Description (optional)
                      </label>
                      <textarea
                        name="description"
                        rows="3"
                        className="form-control login-input"
                        placeholder="Key subjects or achievements"
                        value={formData.description}
                        onChange={handleChange}
                      ></textarea>
                    </div>

                    <div className="d-flex gap-2">
                      <button
                        type="submit"
                        className="btn btn-purple flex-grow-1"
                        disabled={saving}
                      >
                        {saving
                          ? "Saving..."
                          : editingId
                          ? "Update Education"
                          : "Save Education"}
                      </button>

                      {editingId && (
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={handleCancel}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              </div>
            </div>

            <div className="col-lg-8">
              <div className="card portfolio-card p-3">
                <div className="card-body">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <h5 className="fw-bold text-purple mb-0">
                      <i className="bi bi-journal-bookmark-fill me-2"></i>
                      Education List ({filteredEducation.length})
                    </h5>

                    <div style={{ minWidth: "240px" }}>
                      <input
                        type="text"
                        className="form-control form-control-sm login-input"
                        placeholder="Search by degree or college..."
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                      />
                    </div>
                  </div>

                  {loading ? (
                    <div className="text-center py-4">
                      <div className="spinner-border text-purple" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table align-middle mb-0">
                        <thead className="table-light">
                          <tr>
                            <th>Degree / Course</th>
                            <th>College / University</th>
                            <th>Start</th>
                            <th>End</th>
                            <th>Grade</th>
                            <th className="text-end">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredEducation.length === 0 ? (
                            <tr>
                              <td
                                colSpan="6"
                                className="text-center text-muted py-4"
                              >
                                {educationList.length === 0
                                  ? "No education records found. Add your first qualification using the form."
                                  : "No education records match your search."}
                              </td>
                            </tr>
                          ) : (
                            filteredEducation.map((record) => (
                              <tr key={record._id}>
                                <td className="fw-semibold text-dark">
                                  {record.degree}
                                </td>
                                <td className="text-muted small">
                                  {record.institution}
                                </td>
                                <td>{record.startYear}</td>
                                <td>{record.endYear}</td>
                                <td>
                                  {record.grade ? (
                                    <span className="badge rounded-pill badge-purple-soft">
                                      {record.grade}
                                    </span>
                                  ) : (
                                    <span className="text-muted small">—</span>
                                  )}
                                </td>
                                <td className="text-end text-nowrap">
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-purple me-2"
                                    onClick={() => handleEdit(record)}
                                  >
                                    <i className="bi bi-pencil me-1"></i>
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => handleDelete(record)}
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
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Education;
