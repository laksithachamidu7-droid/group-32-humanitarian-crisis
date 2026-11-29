import { Navigate } from 'react-router-dom';
import {
  useAuth,
  getDashboardPath
} from '../context/AuthContext';

export default function ProtectedRoute({
  children,
  roles
}) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/sign-in" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <Navigate
        to={getDashboardPath(user.role)}
        replace
      />
    );
  }

  return children;
}