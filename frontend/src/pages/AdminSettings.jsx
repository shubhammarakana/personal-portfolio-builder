import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { updateAdminEmail, changeAdminPassword } from "../services/api";

function AdminSettings() {
  const navigate = useNavigate();

  // Email change state
  const [currentEmail, setCurrentEmail] = useState(
    sessionStorage.getItem("adminEmail") || ""
  );
  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailSuccess, setEmailSuccess] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  function logoutAndRedirect(message) {
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminEmail");
    navigate("/login", { state: { message } });
  }

  async function handleEmailUpdate(e) {
    e.preventDefault();
    setEmailError("");
    setEmailSuccess("");

    if (!currentEmail.trim() || !newEmail.trim() || !emailPassword) {
      setEmailError("Please fill in all fields.");
      return;
    }

    try {
      setEmailLoading(true);
      const data = await updateAdminEmail({
        currentEmail,
        newEmail,
        currentPassword: emailPassword,
      });

      setEmailSuccess(data.message);
      logoutAndRedirect(data.message);
    } catch (err) {
      setEmailError(err.response?.data?.message || "Failed to update email.");
    } finally {
      setEmailLoading(false);
    }
  }

  async function handlePasswordChange(e) {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    try {
      setPasswordLoading(true);
      const data = await changeAdminPassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      setPasswordSuccess(data.message);
      logoutAndRedirect(data.message);
    } catch (err) {
      setPasswordError(
        err.response?.data?.message || "Failed to change password."
      );
    } finally {
      setPasswordLoading(false);
    }
  }

  return (
    <div className="admin-layout d-flex flex-column flex-lg-row min-vh-100">
      <Sidebar />

      <main className="admin-main flex-grow-1 p-4">
        <div className="container-fluid">
          <div className="pb-3 mb-4 border-bottom">
            <h2 className="fw-bold text-purple mb-1">Admin Settings</h2>
            <p className="text-muted small mb-0">
              Update your admin login email or change your password
            </p>
          </div>

          <div className="row g-4">
            <div className="col-lg-6">
              <div className="card portfolio-card h-100 p-3">
                <div className="card-body">
                  <h5 className="fw-bold text-purple mb-3">
                    <i className="bi bi-envelope-at-fill me-2"></i>
                    Change Username / Email
                  </h5>

                  {emailSuccess && (
                    <div className="alert alert-success py-2 small" role="alert">
                      <i className="bi bi-check-circle me-2"></i>
                      {emailSuccess}
                    </div>
                  )}

                  {emailError && (
                    <div className="alert alert-danger py-2 small" role="alert">
                      <i className="bi bi-exclamation-circle me-2"></i>
                      {emailError}
                    </div>
                  )}

                  <form onSubmit={handleEmailUpdate}>
                    <div className="mb-3">
                      <label
                        htmlFor="currentEmail"
                        className="form-label small fw-semibold"
                      >
                        Current Username / Email
                      </label>
                      <input
                        id="currentEmail"
                        type="email"
                        className="form-control login-input"
                        value={currentEmail}
                        onChange={(e) => setCurrentEmail(e.target.value)}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label
                        htmlFor="newEmail"
                        className="form-label small fw-semibold"
                      >
                        New Username / Email
                      </label>
                      <input
                        id="newEmail"
                        type="email"
                        className="form-control login-input"
                        placeholder="Enter new email"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        required
                      />
                    </div>

                    <div className="mb-4">
                      <label
                        htmlFor="emailCurrentPassword"
                        className="form-label small fw-semibold"
                      >
                        Current Password
                      </label>
                      <input
                        id="emailCurrentPassword"
                        type="password"
                        className="form-control login-input"
                        placeholder="Enter current password"
                        value={emailPassword}
                        onChange={(e) => setEmailPassword(e.target.value)}
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn btn-purple px-4"
                      disabled={emailLoading}
                    >
                      <i className="bi bi-check2-circle me-2"></i>
                      {emailLoading ? "Updating..." : "Update"}
                    </button>
                  </form>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="card portfolio-card h-100 p-3">
                <div className="card-body">
                  <h5 className="fw-bold text-purple mb-3">
                    <i className="bi bi-shield-lock-fill me-2"></i>
                    Change Password
                  </h5>

                  {passwordSuccess && (
                    <div className="alert alert-success py-2 small" role="alert">
                      <i className="bi bi-check-circle me-2"></i>
                      {passwordSuccess}
                    </div>
                  )}

                  {passwordError && (
                    <div className="alert alert-danger py-2 small" role="alert">
                      <i className="bi bi-exclamation-circle me-2"></i>
                      {passwordError}
                    </div>
                  )}

                  <form onSubmit={handlePasswordChange}>
                    <div className="mb-3">
                      <label
                        htmlFor="currentPassword"
                        className="form-label small fw-semibold"
                      >
                        Current Password
                      </label>
                      <input
                        id="currentPassword"
                        type={showPasswords ? "text" : "password"}
                        className="form-control login-input"
                        placeholder="Enter current password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label
                        htmlFor="newPassword"
                        className="form-label small fw-semibold"
                      >
                        New Password
                      </label>
                      <input
                        id="newPassword"
                        type={showPasswords ? "text" : "password"}
                        className="form-control login-input"
                        placeholder="Minimum 8 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label
                        htmlFor="confirmPassword"
                        className="form-label small fw-semibold"
                      >
                        Confirm New Password
                      </label>
                      <input
                        id="confirmPassword"
                        type={showPasswords ? "text" : "password"}
                        className="form-control login-input"
                        placeholder="Re-enter new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-check mb-4">
                      <input
                        id="showPasswords"
                        type="checkbox"
                        className="form-check-input"
                        checked={showPasswords}
                        onChange={(e) => setShowPasswords(e.target.checked)}
                      />
                      <label
                        htmlFor="showPasswords"
                        className="form-check-label small text-muted"
                      >
                        Show / Hide Passwords
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="btn btn-purple px-4"
                      disabled={passwordLoading}
                    >
                      <i className="bi bi-key-fill me-2"></i>
                      {passwordLoading ? "Updating..." : "Update Password"}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default AdminSettings;
