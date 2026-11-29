import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function VolunteerDashboard() {
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const initials = user?.fullName
    ?.split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0])
    .join('')
    .toUpperCase() || 'V';

  function handleLogout() {
    logout();
    navigate('/sign-in', { replace: true });
  }

  return (
    <div className="dashboard-layout">

      <aside className="sidebar">

        <div className="sidebar-section-label">
          Volunteer Panel
        </div>

        <a
          href="#overview"
          className="sidebar-link active"
        >
          🏠 Overview
        </a>

        <a
          href="#assignments"
          className="sidebar-link"
        >
          📋 My Assignments
        </a>

        <a
          href="#profile"
          className="sidebar-link"
        >
          👤 My Profile
        </a>

        <div className="sidebar-section-label">
          System
        </div>

        <button
          className="sidebar-link"
          onClick={() => navigate('/')}
        >
          🏠 Home
        </button>

        <button
          className="sidebar-link"
          onClick={handleLogout}
        >
          🚪 Logout
        </button>

        <div className="sidebar-user">

          <div className="sidebar-avatar">
            {initials}
          </div>

          <div>

            <div className="sidebar-username">
              {user?.fullName}
            </div>

            <div className="sidebar-role">
              Volunteer
            </div>

          </div>

        </div>

      </aside>

      <main className="dashboard-main" id="overview">

        <div className="page-header">

          <h1 className="page-title">
            Volunteer Dashboard
          </h1>

          <p className="page-subtitle">
            Welcome, {user?.fullName}.
            Manage your volunteer account.
          </p>

        </div>

        <div
          className="card card-padded"
          id="profile"
          style={{
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1.25rem',
            flexWrap: 'wrap'
          }}
        >

          <div style={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            background:
              'linear-gradient(135deg, var(--teal), var(--navy))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '1.4rem',
            fontWeight: 800
          }}>
            {initials}
          </div>

          <div>

            <h2 style={{ color: 'var(--navy)' }}>
              {user?.fullName}
            </h2>

            <p className="text-muted">
              {user?.email}
            </p>

            <p className="text-sm">
              Account Type: Volunteer
            </p>

          </div>

        </div>

        <div
          className="stats-grid"
          style={{ marginBottom: '2rem' }}
        >

          {[
            'Assigned Tasks',
            'Active Tasks',
            'Completed Tasks'
          ].map(label => (

            <div
              className="stat-card"
              key={label}
            >

              <div className="stat-value">
                —
              </div>

              <div className="stat-label">
                {label}
              </div>

            </div>

          ))}

        </div>

        <div id="assignments">

          <h2
            className="page-title"
            style={{
              fontSize: '1.1rem',
              marginBottom: '1rem'
            }}
          >
            My Assignments
          </h2>

          <div className="card card-padded">

            <div className="info-banner info">

              <span>ℹ️</span>

              <span>
                Volunteer assignment information is
                currently unavailable.
              </span>

            </div>

            <p className="text-muted">
              Assignment details will appear here when
              the volunteer management service is available.
            </p>

          </div>

        </div>

      </main>

    </div>
  );
}