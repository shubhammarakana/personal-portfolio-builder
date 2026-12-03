import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginAdmin } from "../services/api";

function Login() {
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState(
    location.state?.message || ""
  );
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);
      const data = await loginAdmin(email, password);

      sessionStorage.setItem("adminToken", data.token);
      sessionStorage.setItem("adminEmail", data.admin.email);

      navigate("/admin/dashboard");
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to connect to the server.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page d-flex align-items-center justify-content-center min-vh-100 px-3">
      <div className="card portfolio-card login-card p-4 w-100">
        <div className="card-body">

          <div className="text-center mb-4">
            <h3 className="fw-bold portfolio-logo mb-1">MyPortfolio</h3>
            <h4 className="fw-bold text-dark mb-1">Admin Login</h4>
            <p className="text-muted small mb-0">
              Sign in to manage your portfolio content
            </p>
          </div>

          {successMessage && (
            <div className="alert alert-success py-2 small" role="alert">
              <i className="bi bi-check-circle me-2"></i>
              {successMessage}
            </div>
          )}

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              <i className="bi bi-exclamation-circle me-2"></i>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label htmlFor="email" className="form-label fw-semibold small">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                className="form-control login-input"
                placeholder="admin@portfolio.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="form-label fw-semibold small">
                Password
              </label>
              <div className="input-group">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="form-control login-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  <i className={showPassword ? "bi bi-eye-slash" : "bi bi-eye"}></i>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-purple w-100 py-2 fw-semibold"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                  ></span>
                  Logging in...
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>

          <div className="text-center mt-4">
            <Link to="/" className="text-decoration-none text-purple small fw-semibold">
              <i className="bi bi-arrow-left me-1"></i>
              Back to Portfolio
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
