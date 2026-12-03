import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";

function Sidebar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    const confirmed = window.confirm("Are you sure you want to logout?");
    if (!confirmed) return;

    setMenuOpen(false);
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminEmail");
    navigate("/login");
  }

  return (
    <aside className="admin-sidebar text-white d-flex flex-column">

      <div className="d-flex align-items-center justify-content-between p-3 border-bottom border-light border-opacity-25">
        <Link to="/admin/dashboard" className="text-white text-decoration-none fw-bold fs-5">
          <i className="bi bi-briefcase-fill me-2"></i>
          MyPortfolio
        </Link>

        <button
          type="button"
          className="btn btn-sm btn-outline-light d-lg-none"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle sidebar menu"
        >
          <i className={menuOpen ? "bi bi-x-lg" : "bi bi-list"}></i>
        </button>
      </div>

      <nav className={`p-3 flex-grow-1 flex-column gap-2 ${menuOpen ? "d-flex" : "d-none d-lg-flex"}`}>
        <NavLink
          to="/admin/dashboard"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
          onClick={() => setMenuOpen(false)}
        >
          <i className="bi bi-speedometer2 me-2"></i>
          Dashboard
        </NavLink>

        <NavLink
          to="/admin/profile"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
          onClick={() => setMenuOpen(false)}
        >
          <i className="bi bi-person-badge me-2"></i>
          Profile &amp; Skills
        </NavLink>

        <NavLink
          to="/admin/projects"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
          onClick={() => setMenuOpen(false)}
        >
          <i className="bi bi-kanban me-2"></i>
          Projects
        </NavLink>

        <NavLink
          to="/admin/education"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
          onClick={() => setMenuOpen(false)}
        >
          <i className="bi bi-mortarboard me-2"></i>
          Education
        </NavLink>

        <NavLink
          to="/admin/settings"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
          onClick={() => setMenuOpen(false)}
        >
          <i className="bi bi-gear me-2"></i>
          Admin Settings
        </NavLink>

        <hr className="border-light opacity-25 my-2" />

        <Link
          to="/"
          className="sidebar-link"
          onClick={() => setMenuOpen(false)}
        >
          <i className="bi bi-globe me-2"></i>
          View Portfolio
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="sidebar-link sidebar-logout-btn text-start border-0 mt-lg-auto"
        >
          <i className="bi bi-box-arrow-right me-2"></i>
          Logout
        </button>
      </nav>
    </aside>
  );
}

export default Sidebar;
