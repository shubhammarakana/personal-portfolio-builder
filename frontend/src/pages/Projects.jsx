import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../services/api";

const emptyForm = {
  title: "",
  description: "",
  technologies: "",
  imageUrl: "",
  githubUrl: "",
  liveUrl: "",
};

function Projects() {
  const [projects, setProjects] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function fetchProjects() {
    try {
      setLoading(true);
      const data = await getProjects();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Failed to load projects from the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProjects();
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

    if (!formData.title.trim() || !formData.description.trim()) {
      setError("Project Title and Description are required.");
      return;
    }

    const techArray = formData.technologies
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      technologies: techArray,
      imageUrl: formData.imageUrl.trim(),
      githubUrl: formData.githubUrl.trim(),
      liveUrl: formData.liveUrl.trim(),
    };

    try {
      setSaving(true);
      if (editingId) {
        await updateProject(editingId, payload);
        setMessage("Project updated successfully!");
      } else {
        await createProject(payload);
        setMessage("Project added successfully!");
      }

      setFormData(emptyForm);
      setEditingId(null);
      await fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save project.");
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(project) {
    setFormData({
      title: project.title || "",
      description: project.description || "",
      technologies: Array.isArray(project.technologies)
        ? project.technologies.join(", ")
        : "",
      imageUrl: project.imageUrl || "",
      githubUrl: project.githubUrl || "",
      liveUrl: project.liveUrl || "",
    });
    setEditingId(project._id);
    setMessage("");
    setError("");
  }

  async function handleDelete(project) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.title}"?`
    );
    if (!confirmed) return;

    try {
      setError("");
      setMessage("");
      await deleteProject(project._id);
      setMessage("Project deleted successfully!");

      if (editingId === project._id) {
        handleCancel();
      }
      await fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete project.");
    }
  }

  const filteredProjects = projects.filter((project) =>
    (project.title || "").toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <div className="admin-layout d-flex flex-column flex-lg-row min-vh-100">
      <Sidebar />

      <main className="admin-main flex-grow-1 p-4">
        <div className="container-fluid">

          <div className="pb-3 mb-4 border-bottom">
            <h2 className="fw-bold text-purple mb-1">Project Management</h2>
            <p className="text-muted small mb-0">
              Add, edit, search, and manage portfolio projects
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
                    <i className="bi bi-folder-plus me-2"></i>
                    {editingId ? "Edit Project" : "Add New Project"}
                  </h5>

                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        Project Title *
                      </label>
                      <input
                        type="text"
                        name="title"
                        className="form-control login-input"
                        placeholder="e.g., Personal Portfolio Builder"
                        value={formData.title}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        Description *
                      </label>
                      <textarea
                        name="description"
                        rows="3"
                        className="form-control login-input"
                        placeholder="Short description of the project"
                        value={formData.description}
                        onChange={handleChange}
                        required
                      ></textarea>
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        Technologies Used (comma separated)
                      </label>
                      <input
                        type="text"
                        name="technologies"
                        className="form-control login-input"
                        placeholder="React.js, Node.js, MongoDB"
                        value={formData.technologies}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        Project Image URL (optional)
                      </label>
                      <input
                        type="url"
                        name="imageUrl"
                        className="form-control login-input"
                        placeholder="https://example.com/project.png"
                        value={formData.imageUrl}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        GitHub URL (optional)
                      </label>
                      <input
                        type="url"
                        name="githubUrl"
                        className="form-control login-input"
                        placeholder="https://github.com/username/repo"
                        value={formData.githubUrl}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="mb-4">
                      <label className="form-label small fw-semibold">
                        Live Demo URL (optional)
                      </label>
                      <input
                        type="url"
                        name="liveUrl"
                        className="form-control login-input"
                        placeholder="https://example.com"
                        value={formData.liveUrl}
                        onChange={handleChange}
                      />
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
                          ? "Update Project"
                          : "Save Project"}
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
                      <i className="bi bi-kanban me-2"></i>
                      Project List ({filteredProjects.length})
                    </h5>

                    <div style={{ minWidth: "220px" }}>
                      <input
                        type="text"
                        className="form-control form-control-sm login-input"
                        placeholder="Search by project title..."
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
                            <th>Project Title</th>
                            <th>Technologies</th>
                            <th>GitHub</th>
                            <th>Live Demo</th>
                            <th className="text-end">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredProjects.length === 0 ? (
                            <tr>
                              <td
                                colSpan="5"
                                className="text-center text-muted py-4"
                              >
                                {projects.length === 0
                                  ? "No projects added yet. Use the form to add your first project."
                                  : "No projects match your search."}
                              </td>
                            </tr>
                          ) : (
                            filteredProjects.map((project) => (
                              <tr key={project._id}>
                                <td className="fw-semibold text-dark">
                                  {project.title}
                                </td>
                                <td>
                                  <div className="d-flex flex-wrap gap-1">
                                    {(project.technologies || []).map(
                                      (tech, idx) => (
                                        <span
                                          className="badge rounded-pill badge-purple-soft"
                                          key={idx}
                                        >
                                          {tech}
                                        </span>
                                      )
                                    )}
                                  </div>
                                </td>
                                <td>
                                  {project.githubUrl ? (
                                    <a
                                      href={project.githubUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-purple text-decoration-none small"
                                    >
                                      <i className="bi bi-github me-1"></i>
                                      GitHub
                                    </a>
                                  ) : (
                                    <span className="text-muted small">—</span>
                                  )}
                                </td>
                                <td>
                                  {project.liveUrl ? (
                                    <a
                                      href={project.liveUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-purple text-decoration-none small"
                                    >
                                      <i className="bi bi-box-arrow-up-right me-1"></i>
                                      Demo
                                    </a>
                                  ) : (
                                    <span className="text-muted small">—</span>
                                  )}
                                </td>
                                <td className="text-end text-nowrap">
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-purple me-2"
                                    onClick={() => handleEdit(project)}
                                  >
                                    <i className="bi bi-pencil me-1"></i>
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => handleDelete(project)}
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

export default Projects;
