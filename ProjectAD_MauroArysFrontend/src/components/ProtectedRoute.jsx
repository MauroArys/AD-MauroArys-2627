import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function ProtectedRoute({ children, adminOnly }) {
  const { user } = useAuth();
  const location = useLocation();

  // Niet ingelogd: naar het loginscherm, en onthoud waar je naartoe wou
  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }

  // Ingelogd, maar geen admin terwijl dat nodig is
  if (adminOnly && user.role !== "Admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}
