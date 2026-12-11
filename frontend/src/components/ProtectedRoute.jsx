import { useRef } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Wrap a page with this to make it "signed-in only".
 * Guests are sent to /login, and come back here after signing in.
 *   <ProtectedRoute><AccountPage /></ProtectedRoute>
 *   <ProtectedRoute adminOnly><AdminPage /></ProtectedRoute>   (Milestone 5)
 */
function ProtectedRoute({ children, adminOnly = false }) {
  const { user, checking, isAdmin } = useAuth();
  const location = useLocation();
  const wasSignedIn = useRef(false);
  if (user) wasSignedIn.current = true;

  if (checking) {
    return <p className="wrap section muted">Checking your account…</p>;
  }
  if (!user) {
    // The user just signed out from this page. The sign-out button already
    // sends them home, so render nothing while the page fades out.
    if (wasSignedIn.current) return null;
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default ProtectedRoute;
