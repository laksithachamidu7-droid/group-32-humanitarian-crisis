import {
  NavLink,
  useNavigate
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const navigate = useNavigate();

  const {
    user,
    isAuthenticated,
    logout
  } = useAuth();

  const linkClass = ({ isActive }) =>
    `topbar-link${isActive ? ' active' : ''}`;

  function handleLogout() {
    logout();
    navigate('/sign-in', { replace: true });
  }

  return (
    <nav className="topbar" aria-label="Main navigation">

      <div className="topbar-inner">

        <NavLink to="/" className="topbar-brand">

          <div className="brand-logo">🛡️</div>

          <span className="brand-wordmark">
            RELIEF <span>AI</span>
          </span>

        </NavLink>

        <div className="topbar-nav">

          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>

          {user?.role === 'Victim' && (
            <>
              <NavLink to="/request" className={linkClass}>
                Request Help
              </NavLink>

              <NavLink
                to="/citizen-dashboard"
                className={linkClass}
              >
                My Dashboard
              </NavLink>
            </>
          )}

          {user?.role === 'Admin' && (
            <>
              <NavLink
                to="/dashboard"
                className={linkClass}
              >
                Coordinator
              </NavLink>

              <NavLink
                to="/resources"
                className={linkClass}
              >
                Resources
              </NavLink>
            </>
          )}

          {user?.role === 'Volunteer' && (
            <NavLink
              to="/volunteer-dashboard"
              className={linkClass}
            >
              Volunteer Dashboard
            </NavLink>
          )}

          {user?.role === 'Donor' && (
            <NavLink
              to="/donor-dashboard"
              className={linkClass}
            >
              Donor Dashboard
            </NavLink>
          )}

        </div>

        <div className="topbar-actions">

          {isAuthenticated ? (
            <>
              <span>{user.fullName}</span>

              <button
                className="btn btn-teal btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => navigate('/register')}
              >
                Register
              </button>

              <button
                className="btn btn-teal btn-sm"
                onClick={() => navigate('/sign-in')}
              >
                Sign In
              </button>
            </>
          )}

        </div>

      </div>

    </nav>
  );
}