import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, role }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  // Not logged in (or token expired) -> send to Login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in, but does not have the required role (e.g. rider opening an admin page)
  if (role && user.role !== role) {
    const fallbackPath = user.role === 'admin' ? '/admin/stats' : '/stations';
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
}
