import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DonorDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const initials = user?.fullName
    ?.split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0])
    .join('')
    .toUpperCase() || 'D';

  function handleLogout() {
    logout();
    navigate('/sign-in', { replace: true });
  }

  return (
    <div className="dashboard-layout">

      <aside className="sidebar">

        <div className="sidebar-section-label">
          Donor Panel
        </div>

        <a href="#overview" className="sidebar-link active">
          📊 Overview
        </a>

        <a href="#profile" className="sidebar-link">
          👤 My Profile
        </a>

        <a href="#donations" className="sidebar-link">
          🎁 My Donations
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
              Donor
            </div>
          </div>
        </div>

      </aside>

      <main className="dashboard-main" id="overview">

        <div className="page-header">

          <h1 className="page-title">
            Donor Dashboard
          </h1>

          <p className="page-subtitle">
            Welcome, {user?.fullName}.
            Thank you for supporting humanitarian relief.
          </p>

        </div>

        <div
          id="profile"
          className="card card-padded"
          style={{
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1.25rem'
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
            <h2>{user?.fullName}</h2>

            <p className="text-muted">
              {user?.email}
            </p>

            <p className="text-sm">
              Account Type: Donor
            </p>
          </div>

        </div>

        <div
          className="stats-grid"
          style={{ marginBottom: '2rem' }}
        >

          {[
            'Total Donations',
            'Pending Donations',
            'Completed Donations'
          ].map(label => (

            <div className="stat-card" key={label}>

              <div className="stat-value">
                —
              </div>

              <div className="stat-label">
                {label}
              </div>

            </div>

          ))}

        </div>

        <div id="donations">

          <h2
            className="page-title"
            style={{
              fontSize: '1.2rem',
              marginBottom: '1rem'
            }}
          >
            My Donations
          </h2>

          <div className="card card-padded">

            <div className="info-banner info">
              <span>ℹ️</span>

              <span>
                Donation services are currently unavailable.
              </span>
            </div>

            <p className="text-muted">
              Your donation history will appear here
              when the donation service is connected.
            </p>

          </div>

        </div>

      </main>

    </div>
  );
}