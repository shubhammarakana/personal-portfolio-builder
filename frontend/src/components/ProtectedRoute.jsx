import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { verifyAdmin } from "../services/api";

function ProtectedRoute({ children }) {
  const [checking, setChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      const token = sessionStorage.getItem("adminToken");

      if (!token) {
        setIsAuthenticated(false);
        setChecking(false);
        return;
      }

      try {
        await verifyAdmin();
        setIsAuthenticated(true);
      } catch (error) {

        sessionStorage.removeItem("adminToken");
        sessionStorage.removeItem("adminEmail");
        setIsAuthenticated(false);
      } finally {
        setChecking(false);
      }
    }

    checkAuth();
  }, []);

  if (checking) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-purple" role="status">
          <span className="visually-hidden">Verifying...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
