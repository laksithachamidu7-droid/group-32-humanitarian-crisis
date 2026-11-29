import { useState, useEffect } from 'react';

import {
  useParams,
  useNavigate
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

import {
  getAllRequests,
  getMyRequests,
  normalizeRequest,
  updateRequestStatus
} from '../services/requestService';

import {
  UrgencyChip,
  StatusChip
} from '../components/Chips';

const STATUSES = [
  'Pending',
  'Approved',
  'Rejected',
  'Completed'
];

function formatDate(value) {
  if (!value) return 'Date unavailable';

  return new Date(value).toLocaleString('en-GB');
}

export default function RequestDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user, token } = useAuth();

  const isAdmin = user?.role === 'Admin';

  const dashboardPath = isAdmin
    ? '/dashboard'
    : user?.role === 'Victim'
      ? '/citizen-dashboard'
      : '/volunteer-dashboard';

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    let active = true;

    async function loadRequest() {
      setLoading(true);
      setError('');
      setSuccess('');
      setRequest(null);

      try {
        let data;

        if (user?.role === 'Admin') {
          data = await getAllRequests(token);
        } else if (user?.role === 'Victim') {
          data = await getMyRequests(token);
        } else {
          throw new Error(
            'Request details are not available for this role.'
          );
        }

        const found = data
          .map(normalizeRequest)
          .find(r => String(r.id) === String(id));

        if (!found) {
          throw new Error(
            'Request not found or access denied.'
          );
        }

        if (active) {
          setRequest(found);

          setSelectedStatus(
            STATUSES.find(
              s => s.toLowerCase() === found.status
            ) || ''
          );
        }

      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRequest();

    return () => {
      active = false;
    };
  }, [id, token, user?.role]);

  async function handleStatusUpdate() {
    if (!isAdmin || !request || !selectedStatus) {
      return;
    }

    setUpdating(true);
    setError('');
    setSuccess('');

    try {
      const result = await updateRequestStatus(
        request.id,
        selectedStatus,
        token
      );

      setRequest(previous => ({
        ...previous,
        status: result.status.toLowerCase()
      }));

      setSuccess(
        result.message || 'Status updated successfully.'
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="dashboard-layout">

      <aside className="sidebar">

        <div className="sidebar-section-label">
          Navigation
        </div>

        <button
          className="sidebar-link"
          onClick={() => navigate(dashboardPath)}
        >
          ← Dashboard
        </button>

        <button
          className="sidebar-link"
          onClick={() => navigate('/')}
        >
          🏠 Home
        </button>

      </aside>

      <main className="dashboard-main page-enter">

        <button
          className="btn btn-ghost btn-sm"
          style={{ marginBottom: '1.25rem' }}
          onClick={() => navigate(dashboardPath)}
        >
          ← Back to Dashboard
        </button>

        {loading && (
          <p role="status">Loading request details...</p>
        )}

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="info-banner success" role="status">
            <span>✅</span>
            <span>{success}</span>
          </div>
        )}

        {!loading && request && (
          <>

            <div className="page-header">

              <h1 className="page-title">
                REQ-{request.id} — {request.aidType}
              </h1>

              <div style={{
                display: 'flex',
                gap: '0.5rem',
                flexWrap: 'wrap'
              }}>

                <UrgencyChip urgency={request.urgency} />

                <StatusChip status={request.status} />

                <span className="text-muted text-sm">
                  {formatDate(request.submittedAt)}
                </span>

              </div>

            </div>

            <div className="detail-layout">

              <div className="detail-card">

                <div className="detail-card-title">
                  👤 Citizen Information
                </div>

                <div className="detail-row">

                  <div className="detail-key">Name</div>

                  <div className="detail-value">
                    {request.citizenName ||
                      (!isAdmin
                        ? user?.fullName
                        : 'Unavailable')}
                  </div>

                </div>

                <div className="detail-row">

                  <div className="detail-key">
                    Aid Type
                  </div>

                  <div className="detail-value">
                    {request.aidType}
                  </div>

                </div>

                <div className="detail-row">

                  <div className="detail-key">
                    People Affected
                  </div>

                  <div className="detail-value">
                    {request.peopleAffected}
                  </div>

                </div>

                <div className="detail-row">

                  <div className="detail-key">
                    Urgency
                  </div>

                  <div className="detail-value">
                    <UrgencyChip
                      urgency={request.urgency}
                    />
                  </div>

                </div>

                <div className="detail-row">

                  <div className="detail-key">
                    Status
                  </div>

                  <div className="detail-value">
                    <StatusChip
                      status={request.status}
                    />
                  </div>

                </div>

              </div>

              <div className="detail-card">

                <div className="detail-card-title">
                  📍 Situation Details
                </div>

                <div className="detail-row">

                  <div className="detail-key">
                    Location
                  </div>

                  <div className="detail-value">
                    {request.location}
                  </div>

                </div>

                {request.latitude != null &&
                  request.longitude != null && (

                    <div className="detail-row">

                      <div className="detail-key">
                        GPS Coordinates
                      </div>

                      <div className="detail-value">
                        {Number(request.latitude).toFixed(6)},
                        {' '}
                        {Number(request.longitude).toFixed(6)}
                      </div>

                    </div>

                  )}

                <div className="detail-row">

                  <div className="detail-key">
                    Description
                  </div>

                  <div className="detail-value">
                    {request.description}
                  </div>

                </div>

                <div className="detail-row">

                  <div className="detail-key">
                    Submitted
                  </div>

                  <div className="detail-value">
                    {formatDate(request.submittedAt)}
                  </div>

                </div>

              </div>

              {isAdmin && (

                <div className="detail-card ai-card detail-ai-card">

                  <div className="detail-card-title">
                    🤖 AI Priority Recommendation
                  </div>

                  <div className="info-banner info">
                    AI recommendations are currently
                    unavailable. Review the reported
                    urgency and situation details manually.
                  </div>

                </div>

              )}

            </div>

            {isAdmin && (

              <div className="action-bar">

                <span className="action-bar-label">
                  Coordinator Review
                </span>

                <select
                  className="form-select"
                  aria-label="Request status"
                  value={selectedStatus}
                  disabled={updating}
                  onChange={e => {
                    setSelectedStatus(e.target.value);
                    setSuccess('');
                  }}
                  style={{ maxWidth: 220 }}
                >

                  <option value="" disabled>
                    Select status
                  </option>

                  {STATUSES.map(status => (
                    <option
                      key={status}
                      value={status}
                    >
                      {status}
                    </option>
                  ))}

                </select>

                <button
                  className="btn btn-teal"
                  disabled={
                    updating ||
                    !selectedStatus ||
                    selectedStatus.toLowerCase() ===
                      request.status
                  }
                  onClick={handleStatusUpdate}
                >
                  {updating
                    ? 'Updating...'
                    : 'Update Status'}
                </button>

              </div>

            )}

          </>
        )}

      </main>

    </div>
  );
}