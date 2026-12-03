import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { getProfile, getProjects, getEducation, getPhotoSrc } from "../services/api";

function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [education, setEducation] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const adminEmail = sessionStorage.getItem("adminEmail") || "Admin";
  const todayDate = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        setLoading(true);
        setError("");

        const profileData = await getProfile();
        const projectsData = await getProjects();
        const educationData = await getEducation();

        setProfile(profileData || null);
        setProjects(Array.isArray(projectsData) ? projectsData : []);
        setEducation(Array.isArray(educationData) ? educationData : []);
      } catch (err) {
        setError("Failed to load dashboard data from the server.");
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  const totalProfiles = profile ? 1 : 0;
  const totalSkills =
    profile && Array.isArray(profile.skills) ? profile.skills.length : 0;
  const totalProjects = projects.length;
  const totalEducation = education.length;

  const recentProjects = projects.slice(-3).reverse();

  const statCards = [
    {
      label: "Total Profiles",
      value: totalProfiles,
      icon: "bi-person-check-fill",
    },
    {
      label: "Total Skills",
      value: totalSkills,
      icon: "bi-lightning-charge-fill",
    },
    {
      label: "Total Projects",
      value: totalProjects,
      icon: "bi-folder-fill",
    },
    {
      label: "Total Education Records",
      value: totalEducation,
      icon: "bi-mortarboard-fill",
    },
  ];

  return (
    <div className="admin-layout d-flex flex-column flex-lg-row min-vh-100">
      <Sidebar />

      <main className="admin-main flex-grow-1 p-4">
        <div className="container-fluid">

          <div className="d-flex flex-wrap justify-content-between align-items-center pb-3 mb-4 border-bottom gap-3">
            <div>
              <h2 className="fw-bold text-dark mb-1">Dashboard</h2>
              <p className="text-muted small mb-0">
                Welcome Admin ({adminEmail}) &bull; {todayDate}
              </p>
            </div>
            <div className="d-flex align-items-center gap-2 bg-light px-3 py-2 rounded-pill border">
              <i className="bi bi-person-circle fs-4 text-purple"></i>
              <span className="small fw-semibold text-dark">Admin</span>
            </div>
          </div>

          {loading && (
            <div className="text-center py-4">
              <div className="spinner-border text-purple" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="text-muted small mt-2 mb-0">
                Loading dashboard data...
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="alert alert-danger" role="alert">
              <i className="bi bi-exclamation-triangle me-2"></i>
              {error}
            </div>
          )}

          {!loading && !error && (
            <>

              <div className="row g-3 mb-4">
                {statCards.map((card, index) => (
                  <div className="col-sm-6 col-xl-3" key={index}>
                    <div className="card stat-card h-100 p-3">
                      <div className="card-body d-flex align-items-center justify-content-between p-1">
                        <div>
                          <p className="text-muted small fw-semibold mb-1">
                            {card.label}
                          </p>
                          <h3 className="fw-bold text-purple mb-0">
                            {card.value}
                          </h3>
                        </div>
                        <div className="stat-icon-box">
                          <i className={`bi ${card.icon} fs-4 text-purple`}></i>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="row g-4 mb-4">
                <div className="col-lg-8">
                  <div className="card portfolio-card h-100 p-3">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="fw-bold text-dark mb-0">
                          Profile Overview
                        </h5>
                        <Link
                          to="/admin/profile"
                          className="btn btn-sm btn-purple"
                        >
                          <i className="bi bi-pencil-square me-1"></i>
                          Edit Profile
                        </Link>
                      </div>

                      {profile ? (
                        <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-3">
                          <img
                            src={getPhotoSrc(profile.photoUrl || profile.photo)}
                            alt={profile.name}
                            className="dashboard-avatar"
                          />
                          <div>
                            <h5 className="fw-bold text-dark mb-1">
                              {profile.name}
                            </h5>
                            <p className="text-purple small fw-semibold mb-2">
                              {profile.title || profile.designation}
                            </p>
                            <p className="text-muted small mb-0">
                              {profile.bio || profile.shortIntro}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-muted small mb-0">
                          No profile record found in the database yet.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="col-lg-4">
                  <div className="card portfolio-card h-100 p-3">
                    <div className="card-body d-flex flex-column">
                      <h5 className="fw-bold text-dark mb-3">Quick Actions</h5>
                      <div className="d-grid gap-2 my-auto">
                        <Link to="/admin/profile" className="btn btn-purple">
                          <i className="bi bi-person-gear me-2"></i>
                          Manage Profile
                        </Link>
                        <Link
                          to="/admin/projects"
                          className="btn btn-outline-purple"
                        >
                          <i className="bi bi-folder-plus me-2"></i>
                          Manage Projects
                        </Link>
                        <Link
                          to="/admin/education"
                          className="btn btn-outline-purple"
                        >
                          <i className="bi bi-mortarboard me-2"></i>
                          Manage Education
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card portfolio-card p-3">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold text-dark mb-0">Recent Projects</h5>
                    <span className="badge rounded-pill badge-purple-soft px-3 py-2">
                      Latest {recentProjects.length}
                    </span>
                  </div>

                  <div className="table-responsive">
                    <table className="table align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Project Title</th>
                          <th>Technologies</th>
                          <th>GitHub Link</th>
                          <th className="text-end">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentProjects.length === 0 ? (
                          <tr>
                            <td colSpan="4" className="text-center text-muted py-4">
                              No projects found in the database.
                            </td>
                          </tr>
                        ) : (
                          recentProjects.map((project, index) => {
                            const projectTitle = project.title || project.name;
                            const githubLink = project.githubUrl || project.githubLink;
                            const liveLink = project.liveUrl || project.liveLink;
                            return (
                              <tr key={project._id || index}>
                                <td className="fw-semibold text-dark">
                                  {projectTitle}
                                </td>
                                <td>
                                  <div className="d-flex flex-wrap gap-1">
                                    {(project.technologies || []).map(
                                      (tech, techIndex) => (
                                        <span
                                          className="badge rounded-pill badge-purple-soft"
                                          key={techIndex}
                                        >
                                          {tech}
                                        </span>
                                      )
                                    )}
                                  </div>
                                </td>
                                <td>
                                  {githubLink ? (
                                    <a
                                      href={githubLink}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-purple text-decoration-none small"
                                    >
                                      <i className="bi bi-github me-1"></i>
                                      GitHub Repo
                                    </a>
                                  ) : (
                                    <span className="text-muted small">N/A</span>
                                  )}
                                </td>
                                <td className="text-end">
                                  {liveLink || githubLink ? (
                                    <a
                                      href={liveLink || githubLink}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="btn btn-sm btn-outline-purple"
                                    >
                                      View
                                    </a>
                                  ) : (
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-secondary"
                                      disabled
                                    >
                                      View
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
