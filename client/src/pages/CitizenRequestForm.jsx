import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents
} from 'react-leaflet';

import L from 'leaflet';

import {
  HELP_TYPES,
  URGENCY_LEVELS
} from '../data/sampleData';

import { useAuth } from '../context/AuthContext';
import { createRequest } from '../services/requestService';

import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

const SL_CENTER = [7.8731, 80.7718];

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click: e => onMapClick(e.latlng)
  });

  return null;
}

export default function CitizenRequestForm() {
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [form, setForm] = useState({
    helpType: '',
    urgency: '',
    location: '',
    peopleAffected: '',
    description: ''
  });

  const [pin, setPin] = useState(null);
  const [error, setError] = useState('');
  const [geoError, setGeoError] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const mapRef = useRef();

  function set(field, value) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }));

    setError('');
  }

  function handleGeolocate() {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported.');
      return;
    }

    setGeoLoading(true);
    setGeoError('');

    navigator.geolocation.getCurrentPosition(
      position => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        setPin({ lat, lng });
        setGeoLoading(false);

        mapRef.current?.flyTo([lat, lng], 14);
      },
      () => {
        setGeoLoading(false);

        setGeoError(
          'Unable to access your location. Please place a pin manually.'
        );
      },
      { timeout: 10000 }
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError('');

    if (!form.helpType || !form.urgency) {
      setError('Please select help type and urgency.');
      return;
    }

    if (!form.location.trim() && !pin) {
      setError('Please enter your location or place a map pin.');
      return;
    }

    const people = Number(form.peopleAffected);

    if (
      !Number.isInteger(people) ||
      people < 1 ||
      people > 2147483647
    ) {
      setError('Please enter a valid number of affected people.');
      return;
    }

    if (!form.description.trim()) {
      setError('Please describe your situation.');
      return;
    }

    const payload = {
      helpType: form.helpType,
      urgency: form.urgency,
      location: form.location.trim() ||
        `Pinned location (${pin.lat.toFixed(6)}, ${pin.lng.toFixed(6)})`,
      latitude: pin
        ? Number(pin.lat.toFixed(6))
        : null,
      longitude: pin
        ? Number(pin.lng.toFixed(6))
        : null,
      peopleAffected: people,
      description: form.description.trim()
    };

    setLoading(true);

    try {
      const response = await createRequest(payload, token);

      setSubmittedData({
        ...payload,
        requestId: response.requestId,
        status: response.status
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="page-full"
      style={{ background: 'var(--bg-page)' }}
    >

      <div className="request-banner">
        <div style={{ maxWidth: 820, margin: '0 auto' }}>

          <h1>Tell us how we can help.</h1>

          <p>
            Select the assistance you need and provide
            your current location.
          </p>

        </div>
      </div>

      <div
        className="request-form-wrap"
        style={{ padding: '2rem 1.5rem 4rem' }}
      >

        <div className="info-banner info">
          <span>👤</span>
          <span>
            Submitting as <strong>{user?.fullName}</strong>
          </span>
        </div>

        <form
          className="card card-padded"
          style={{ padding: '2rem' }}
          onSubmit={handleSubmit}
        >

          {error && (
            <div
              className="form-error"
              role="alert"
              style={{ marginBottom: '1rem' }}
            >
              {error}
            </div>
          )}

          <div className="form-group">

            <label className="form-label">
              What help do you need? *
            </label>

            <div className="help-type-group">

              {HELP_TYPES.map(ht => (
                <button
                  key={ht.value}
                  type="button"
                  className={`help-type-btn${
                    form.helpType === ht.value
                      ? ' selected'
                      : ''
                  }`}
                  onClick={() => set('helpType', ht.value)}
                  aria-pressed={form.helpType === ht.value}
                >
                  {ht.icon} {ht.label}
                </button>
              ))}

            </div>

          </div>

          <div className="form-group">

            <label className="form-label">
              Urgency *
            </label>

            <div className="help-type-group">

              {URGENCY_LEVELS.map(u => (
                <button
                  key={u.value}
                  type="button"
                  className={`help-type-btn${
                    form.urgency === u.value
                      ? ' selected'
                      : ''
                  }`}
                  onClick={() => set('urgency', u.value)}
                  aria-pressed={form.urgency === u.value}
                  style={
                    form.urgency === u.value
                      ? {
                          borderColor: u.color,
                          background: `${u.color}18`,
                          color: u.color
                        }
                      : {}
                  }
                >
                  {u.value.toUpperCase()}
                </button>
              ))}

            </div>

          </div>

          <div className="form-row">

            <div className="form-group">

              <label
                className="form-label"
                htmlFor="request-location"
              >
                Current Location or Landmark
              </label>

              <input
                id="request-location"
                className="form-input"
                value={form.location}
                maxLength={200}
                placeholder="City, address or landmark"
                onChange={e =>
                  set('location', e.target.value)
                }
              />

            </div>

            <div className="form-group">

              <label
                className="form-label"
                htmlFor="request-people"
              >
                People Affected *
              </label>

              <input
                id="request-people"
                className="form-input"
                type="number"
                min="1"
                max="2147483647"
                step="1"
                required
                value={form.peopleAffected}
                onChange={e =>
                  set('peopleAffected', e.target.value)
                }
              />

            </div>

          </div>

          <div className="form-group">

            <label className="form-label">
              Pin your location
            </label>

            <div className="map-wrapper">

              <div className="map-toolbar">

                <strong>Sri Lanka</strong>

                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={handleGeolocate}
                  disabled={geoLoading}
                  style={{ marginLeft: 'auto' }}
                >
                  {geoLoading
                    ? 'Locating...'
                    : '📍 Use My Location'}
                </button>

                {pin && (
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={() => setPin(null)}
                  >
                    Clear Pin
                  </button>
                )}

              </div>

              <MapContainer
                center={SL_CENTER}
                zoom={7}
                ref={mapRef}
                style={{
                  width: '100%',
                  height: 320
                }}
              >

                <TileLayer
                  attribution="&copy; OpenStreetMap contributors"
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapClickHandler
                  onMapClick={setPin}
                />

                {pin && (
                  <Marker position={[pin.lat, pin.lng]} />
                )}

              </MapContainer>

              <div className="map-coords">

                {pin
                  ? `${pin.lat.toFixed(6)}, ${pin.lng.toFixed(6)}`
                  : 'Click the map to place a pin.'}

              </div>

            </div>

            {geoError && (
              <div className="form-error" role="alert">
                {geoError}
              </div>
            )}

          </div>

          <div className="form-group">

            <label
              className="form-label"
              htmlFor="request-description"
            >
              Describe your situation *
            </label>

            <textarea
              id="request-description"
              className="form-textarea"
              rows={4}
              maxLength={1000}
              required
              value={form.description}
              onChange={e =>
                set('description', e.target.value)
              }
              placeholder="Explain your situation and immediate needs."
            />

            <span className="form-hint">
              {form.description.length}/1000 characters
            </span>

          </div>

          <button
            type="submit"
            className="btn btn-teal btn-lg btn-full"
            disabled={loading || Boolean(submittedData)}
          >
            {loading
              ? 'Submitting Request...'
              : '🚨 Send Assistance Request'}
          </button>

        </form>

      </div>

      {submittedData && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="success-title"
        >

          <div className="modal-box">

            <span className="modal-icon">✅</span>

            <h2 id="success-title">
              Request Submitted!
            </h2>

            <p>
              Your assistance request has been registered.
            </p>

            <div className="modal-location-box">

              <div>
                Request ID:
                <strong> #{submittedData.requestId}</strong>
              </div>

              <div>
                Status:
                <strong> {submittedData.status}</strong>
              </div>

              <div>
                Help Type:
                <strong> {submittedData.helpType}</strong>
              </div>

              <div>
                Location:
                <strong> {submittedData.location}</strong>
              </div>

              <div>
                People Affected:
                <strong> {submittedData.peopleAffected}</strong>
              </div>

            </div>

            <button
              className="btn btn-teal btn-full"
              onClick={() =>
                navigate('/citizen-dashboard')
              }
            >
              View My Requests →
            </button>

          </div>

        </div>
      )}

    </div>
  );
}