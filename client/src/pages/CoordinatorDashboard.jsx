import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

import {
  getAllRequests,
  normalizeRequest
} from '../services/requestService';

import {
  UrgencyChip,
  StatusChip
} from '../components/Chips';

import { URGENCY_LEVELS } from '../data/sampleData';

const PRIORITY = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1
};

const FILTERS = [
  { id: 'all', label: 'All Requests' },
  { id: 'critical', label: '🔴 Critical' },
  { id: 'high', label: '🟠 High' },
  { id: 'medium', label: '🟡 Medium' },
  { id: 'low', label: '🟢 Low' },
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'completed', label: 'Completed' },
  { id: 'rejected', label: 'Rejected' }
];

function formatDate(value) {
  if (!value) return 'Date unavailable';

  return new Date(value).toLocaleString('en-GB');
}

export default function CoordinatorDashboard() {
  const navigate = useNavigate();

  const { user, token, logout } = useAuth();

  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadRequests() {
      setLoading(true);
      setError('');

      try {
        const data = await getAllRequests(token);

        if (active) {
          setRequests(data.map(normalizeRequest));
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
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

  const counts = [
    {
      label: 'Total Requests',
      value: requests.length,
      color: 'var(--teal-dark)'
    },
    {
      label: 'Critical',
      value: requests.filter(
        r => r.urgency === 'critical'
      ).length,
      color: '#ef4444'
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

  const filtered = filter === 'all'
    ? requests
    : requests.filter(
        r => r.urgency === filter ||
             r.status === filter
      );

  const sorted = [...filtered].sort((a, b) => {
    const priorityDifference =
      (PRIORITY[b.urgency] || 0) -
      (PRIORITY[a.urgency] || 0);

    if (priorityDifference !== 0) {
      return priorityDifference;
    }

    return new Date(b.submittedAt || 0) -
           new Date(a.submittedAt || 0);
  });

  const initials = user?.fullName
    ?.split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0])
    .join('')
    .toUpperCase() || 'A';

  return (
    <div className="dashboard-layout">

      <aside className="sidebar">

        <div className="sidebar-section-label">
          Coordinator
        </div>

        <a href="#overview" className="sidebar-link active">
          📊 Overview
        </a>

        <a href="#requests" className="sidebar-link">
          📋 All Requests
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
              Coordinator / Admin
            </div>
          </div>

        </div>

      </aside>

      <main className="dashboard-main" id="overview">

        <div className="page-header">

          <h1 className="page-title">
            Coordinator Dashboard
          </h1>

          <p className="page-subtitle">
            Review and manage incoming humanitarian
            assistance requests.
          </p>

        </div>

        <button
          className="btn btn-outline"
          disabled={loading}
          style={{ marginBottom: '1.5rem' }}
          onClick={() =>
            setRefreshKey(value => value + 1)
          }
        >
          🔄 Refresh Requests
        </button>

        {loading && (
          <p role="status">Loading requests...</p>
        )}

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>

            <div className="stats-grid">

              {counts.map(stat => (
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

            <div
              id="requests"
              style={{ marginTop: '2rem' }}
            >

              <div className="filter-row">

                {FILTERS.map(item => (
                  <button
                    key={item.id}
                    className={`filter-pill${
                      filter === item.id ? ' active' : ''
                    }`}
                    onClick={() => setFilter(item.id)}
                    aria-pressed={filter === item.id}
                  >
                    {item.label}
                  </button>
                ))}

              </div>

              <p
                className="text-muted text-sm"
                style={{ marginBottom: '1rem' }}
              >
                Showing {sorted.length} of {requests.length}
                {' '}requests — sorted by reported urgency.
              </p>

              <div className="request-list">

                {sorted.length === 0 && (
                  <div className="card card-padded">
                    No requests match this filter.
                  </div>
                )}

                {sorted.map(req => (
                  <article
                    key={req.id}
                    className="request-card"
                    style={{
                      '--urgency-color':
                        URGENCY_LEVELS.find(
                          u => u.value === req.urgency
                        )?.color || 'var(--teal)'
                    }}
                  >

                    <div className="request-card-header">

                      <div style={{ flex: 1 }}>

                        <div className="request-id">
                          REQ-{req.id}
                        </div>

                        <div className="request-name">
                          {req.citizenName}
                        </div>

                        <div className="request-aidtype">
                          {req.aidType}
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

                      <span>📍 {req.location}</span>

                      <span>
                        👥 {req.peopleAffected} affected
                      </span>

                      <span>
                        🕐 {formatDate(req.submittedAt)}
                      </span>

                    </div>

                    <button
                      className="btn btn-teal btn-sm"
                      style={{ marginTop: '1rem' }}
                      onClick={() =>
                        navigate(`/request/${req.id}`)
                      }
                    >
                      View Details →
                    </button>

                  </article>
                ))}

              </div>

            </div>

          </>
        )}

      </main>

    </div>
  );
}