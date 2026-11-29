import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

import {
  getMyRequests,
  normalizeRequest
} from '../services/requestService';

import {
  UrgencyChip,
  StatusChip
} from '../components/Chips';

import { URGENCY_LEVELS } from '../data/sampleData';

function formatDate(value) {
  if (!value) return 'Date unavailable';

  return new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function CitizenDashboard() {
  const navigate = useNavigate();

  const { user, token, logout } = useAuth();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadRequests() {
      setLoading(true);
      setError('');

      try {
        const data = await getMyRequests(token);

        if (active) {
          setRequests(data.map(normalizeRequest));
        }

      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRequests();

    return () => {
      active = false;
    };

  }, [token, refreshKey]);

  function handleLogout() {
    logout();
    navigate('/sign-in', { replace: true });
  }

  const stats = [
    {
      label: 'Total Requests',
      value: requests.length,
      color: 'var(--teal-dark)'
    },
    {
      label: 'Pending',
      value: requests.filter(
        r => r.status === 'pending'
      ).length,
      color: '#f97316'
    },
    {
      label: 'Approved',
      value: requests.filter(
        r => r.status === 'approved'
      ).length,
      color: '#2563eb'
    },
    {
      label: 'Completed',
      value: requests.filter(
        r => r.status === 'completed'
      ).length,
      color: '#16a34a'
    },
    {
      label: 'Rejected',
      value: requests.filter(
        r => r.status === 'rejected'
      ).length,
      color: '#dc2626'
    }
  ];

  const initials = user?.fullName
    ?.split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0])
    .join('')
    .toUpperCase() || 'C';

  return (
    <div className="dashboard-layout">

      <aside className="sidebar">

        <div className="sidebar-section-label">
          My Account
        </div>

        <a
          href="#overview"
          className="sidebar-link active"
        >
          🏠 Overview
        </a>

        <a
          href="#requests"
          className="sidebar-link"
        >
          📋 My Requests
        </a>

        <button
          className="sidebar-link"
          onClick={() => navigate('/request')}
        >
          🆘 New Request
        </button>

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
              Citizen
            </div>

          </div>

        </div>

      </aside>

      <main
        className="dashboard-main"
        id="overview"
      >

        <div className="page-header">

          <h1 className="page-title">
            My Dashboard
          </h1>

          <p className="page-subtitle">
            Welcome, {user?.fullName}.
            Track your assistance requests.
          </p>

        </div>

        <div
          style={{
            marginBottom: '2rem',
            display: 'flex',
            gap: '1rem',
            flexWrap: 'wrap'
          }}
        >

          <button
            className="btn btn-teal btn-lg"
            onClick={() => navigate('/request')}
          >
            🚨 Submit New Request
          </button>

          <button
            className="btn btn-outline"
            disabled={loading}
            onClick={() =>
              setRefreshKey(value => value + 1)
            }
          >
            🔄 Refresh
          </button>

        </div>

        {loading && (
          <p role="status">Loading your requests...</p>
        )}

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>

            <div
              className="stats-grid"
              style={{ marginBottom: '2rem' }}
            >

              {stats.map(stat => (
                <div
                  className="stat-card"
                  key={stat.label}
                >

                  <div
                    className="stat-value"
                    style={{ color: stat.color }}
                  >
                    {stat.value}
                  </div>

                  <div className="stat-label">
                    {stat.label}
                  </div>

                </div>
              ))}

            </div>

            <div id="requests">

              <h2
                className="page-title"
                style={{
                  fontSize: '1.1rem',
                  marginBottom: '1rem'
                }}
              >
                My Requests
              </h2>

              {requests.length === 0 && (
                <div className="card card-padded">
                  You have not submitted any assistance
                  requests yet.
                </div>
              )}

              <div className="request-list">

                {requests.map(req => {
                  const urgency = URGENCY_LEVELS.find(
                    u => u.value === req.urgency
                  );

                  return (
                    <article
                      key={req.id}
                      className="request-card"
                      style={{
                        '--urgency-color':
                          urgency?.color || 'var(--teal)'
                      }}
                    >

                      <div className="request-card-header">

                        <div style={{ flex: 1 }}>

                          <div className="request-id">
                            REQ-{req.id}
                          </div>

                          <div className="request-name">
                            {req.aidType}
                          </div>

                          <div className="request-aidtype">
                            {req.location}
                          </div>

                        </div>

                        <div style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.4rem'
                        }}>

                          <UrgencyChip
                            urgency={req.urgency}
                          />

                          <StatusChip
                            status={req.status}
                          />

                        </div>

                      </div>

                      <p className="request-desc">
                        {req.description}
                      </p>

                      <div className="request-card-footer">

                        <span>
                          🕐 {formatDate(req.submittedAt)}
                        </span>

                        <span>
                          👥 {req.peopleAffected} affected
                        </span>

                        {req.latitude != null &&
                          req.longitude != null && (
                            <span>
                              📍 {Number(req.latitude).toFixed(4)},
                              {' '}
                              {Number(req.longitude).toFixed(4)}
                            </span>
                          )}

                      </div>

                    </article>
                  );
                })}

              </div>

            </div>

          </>
        )}

      </main>

    </div>
  );
}