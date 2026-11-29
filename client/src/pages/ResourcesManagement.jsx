import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import {
  getResources,
  createResource,
  updateResource,
  deleteResource
} from '../services/resourceService';

const EMPTY_FORM = {
  resourceName: '',
  category: '',
  quantity: '',
  unit: '',
  location: ''
};

export default function ResourcesManagement() {
  const navigate = useNavigate();
  const { token, user, logout } = useAuth();

  const [resources, setResources] = useState([]);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  async function loadResources() {
    setLoading(true);
    setError('');

    try {
      const data = await getResources(token);

      if (!Array.isArray(data)) {
        throw new Error('Invalid resource response.');
      }

      setResources(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadResources();
  }, [token]);

  function set(field, value) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }));
  }

  function resetForm() {
    setForm({ ...EMPTY_FORM });
    setEditingId(null);
  }

  function handleEdit(resource) {
    setEditingId(resource.resourceId);

    setForm({
      resourceName: resource.resourceName || '',
      category: resource.category || '',
      quantity: String(resource.quantity ?? ''),
      unit: resource.unit || '',
      location: resource.location || ''
    });

    setError('');
    setSuccess('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError('');
    setSuccess('');

    const quantity = Number(form.quantity);

    if (
      !form.resourceName.trim() ||
      !form.category.trim() ||
      !form.unit.trim() ||
      !form.location.trim()
    ) {
      setError('Please complete all resource fields.');
      return;
    }

    if (
      form.quantity.trim() === '' ||
      !Number.isInteger(quantity) ||
      quantity < 0 ||
      quantity > 2147483647
    ) {
      setError('Please enter a valid quantity.');
      return;
    }

    const payload = {
      resourceName: form.resourceName.trim(),
      category: form.category.trim(),
      quantity,
      unit: form.unit.trim(),
      location: form.location.trim()
    };

    setSaving(true);

    try {
      if (editingId !== null) {
        await updateResource(
          editingId,
          payload,
          token
        );

        setSuccess('Resource updated successfully.');

      } else {
        await createResource(payload, token);

        setSuccess('Resource added successfully.');
      }

      resetForm();
      await loadResources();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(resource) {
    const confirmed = window.confirm(
      `Delete "${resource.resourceName}"?`
    );

    if (!confirmed) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await deleteResource(
        resource.resourceId,
        token
      );

      if (editingId === resource.resourceId) {
        resetForm();
      }

      setSuccess('Resource deleted successfully.');

      await loadResources();

    } catch (err) {
      setError(
        err.status === 409
          ? 'This resource is linked to another record and cannot be deleted.'
          : err.message
      );
    } finally {
      setSaving(false);
    }
  }

  const filtered = resources.filter(resource =>
    [
      resource.resourceName,
      resource.category,
      resource.location
    ].some(value =>
      String(value ?? '')
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  );

  const lowStock = resources.filter(
    resource => resource.quantity > 0 &&
                resource.quantity < 10
  ).length;

  const outOfStock = resources.filter(
    resource => resource.quantity === 0
  ).length;

  return (
    <div className="dashboard-layout">

      <aside className="sidebar">

        <div className="sidebar-section-label">
          Coordinator
        </div>

        <button
          className="sidebar-link"
          onClick={() => navigate('/dashboard')}
        >
          📊 Dashboard
        </button>

        <a
          href="#resources"
          className="sidebar-link active"
        >
          📦 Resources
        </a>

        <a
          href="#resource-form"
          className="sidebar-link"
        >
          ➕ Manage Resources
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
          onClick={() => {
            logout();
            navigate('/sign-in', { replace: true });
          }}
        >
          🚪 Logout
        </button>

        <div className="sidebar-user">

          <div className="sidebar-avatar">
            A
          </div>

          <div>

            <div className="sidebar-username">
              {user?.fullName}
            </div>

            <div className="sidebar-role">
              Administrator
            </div>

          </div>

        </div>

      </aside>

      <main className="dashboard-main">

        <div className="page-header">

          <h1 className="page-title">
            Resources Management
          </h1>

          <p className="page-subtitle">
            Manage humanitarian aid supplies and inventory.
          </p>

        </div>

        {error && (
          <div
            className="form-error"
            role="alert"
            style={{ marginBottom: '1rem' }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            className="info-banner success"
            role="status"
          >
            ✅ {success}
          </div>
        )}

        {!loading && !error && (
          <div
            className="stats-grid"
            style={{ marginBottom: '2rem' }}
          >

            {[
              ['Total Resources', resources.length],
              ['Low Stock', lowStock],
              ['Out of Stock', outOfStock]
            ].map(([label, value]) => (

              <div
                className="stat-card"
                key={label}
              >

                <div className="stat-value">
                  {value}
                </div>

                <div className="stat-label">
                  {label}
                </div>

              </div>

            ))}

          </div>
        )}

        <div
          id="resource-form"
          className="card card-padded"
          style={{ marginBottom: '2rem' }}
        >

          <h2
            className="page-title"
            style={{
              fontSize: '1.2rem',
              marginBottom: '1rem'
            }}
          >
            {editingId !== null
              ? 'Edit Resource'
              : 'Add New Resource'}
          </h2>

          <form onSubmit={handleSubmit}>

            <div className="form-row">

              <div className="form-group">

                <label
                  className="form-label"
                  htmlFor="resource-name"
                >
                  Resource Name *
                </label>

                <input
                  id="resource-name"
                  className="form-input"
                  placeholder="Drinking Water"
                  value={form.resourceName}
                  onChange={e =>
                    set('resourceName', e.target.value)
                  }
                  required
                />

              </div>

              <div className="form-group">

                <label
                  className="form-label"
                  htmlFor="resource-category"
                >
                  Category *
                </label>

                <input
                  id="resource-category"
                  className="form-input"
                  placeholder="Food & Water"
                  value={form.category}
                  onChange={e =>
                    set('category', e.target.value)
                  }
                  required
                />

              </div>

            </div>

            <div className="form-row">

              <div className="form-group">

                <label
                  className="form-label"
                  htmlFor="resource-quantity"
                >
                  Quantity *
                </label>

                <input
                  id="resource-quantity"
                  className="form-input"
                  type="number"
                  min="0"
                  max="2147483647"
                  step="1"
                  value={form.quantity}
                  onChange={e =>
                    set('quantity', e.target.value)
                  }
                  required
                />

              </div>

              <div className="form-group">

                <label
                  className="form-label"
                  htmlFor="resource-unit"
                >
                  Unit *
                </label>

                <input
                  id="resource-unit"
                  className="form-input"
                  placeholder="Bottles, Packs, Litres"
                  value={form.unit}
                  onChange={e =>
                    set('unit', e.target.value)
                  }
                  required
                />

              </div>

            </div>

            <div className="form-group">

              <label
                className="form-label"
                htmlFor="resource-location"
              >
                Storage Location *
              </label>

              <input
                id="resource-location"
                className="form-input"
                placeholder="Colombo Distribution Centre"
                value={form.location}
                onChange={e =>
                  set('location', e.target.value)
                }
                required
              />

            </div>

            <div style={{
              display: 'flex',
              gap: '0.75rem'
            }}>

              <button
                className="btn btn-teal"
                type="submit"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Update Resource'
                    : '➕ Add Resource'}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

        </div>

        <div id="resources">

          <h2
            className="page-title"
            style={{ fontSize: '1.2rem' }}
          >
            Available Resources
          </h2>

          <div style={{
            display: 'flex',
            gap: '1rem',
            margin: '1rem 0'
          }}>

            <input
              className="form-input"
              placeholder="Search resources..."
              aria-label="Search resources"
              value={search}
              onChange={e =>
                setSearch(e.target.value)
              }
            />

            <button
              className="btn btn-outline"
              onClick={loadResources}
              disabled={loading || saving}
            >
              Refresh
            </button>

          </div>

          {loading && (
            <p role="status">Loading resources...</p>
          )}

          {!loading && !error &&
            filtered.length === 0 && (
              <div className="card card-padded">
                No resources found.
              </div>
            )}

          {!loading && filtered.length > 0 && (

            <div
              className="card"
              style={{ overflowX: 'auto' }}
            >

              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '0.875rem'
              }}>

                <thead>

                  <tr style={{
                    background: 'var(--bg-hover)'
                  }}>

                    {[
                      'Resource',
                      'Category',
                      'Quantity',
                      'Unit',
                      'Location',
                      'Actions'
                    ].map(heading => (

                      <th
                        key={heading}
                        style={{
                          padding: '1rem',
                          textAlign: 'left'
                        }}
                      >
                        {heading}
                      </th>

                    ))}

                  </tr>

                </thead>

                <tbody>

                  {filtered.map(resource => (

                    <tr
                      key={resource.resourceId}
                      style={{
                        borderBottom: '1px solid var(--border)'
                      }}
                    >

                      <td style={{ padding: '1rem' }}>
                        {resource.resourceName}
                      </td>

                      <td style={{ padding: '1rem' }}>
                        {resource.category}
                      </td>

                      <td style={{
                        padding: '1rem',
                        fontWeight: 700,
                        color: resource.quantity < 10
                          ? '#dc2626'
                          : 'var(--teal-dark)'
                      }}>
                        {resource.quantity}
                      </td>

                      <td style={{ padding: '1rem' }}>
                        {resource.unit}
                      </td>

                      <td style={{ padding: '1rem' }}>
                        {resource.location}
                      </td>

                      <td style={{ padding: '1rem' }}>

                        <div style={{
                          display: 'flex',
                          gap: '0.5rem'
                        }}>

                          <button
                            className="btn btn-outline btn-sm"
                            disabled={saving}
                            onClick={() =>
                              handleEdit(resource)
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="btn btn-danger btn-sm"
                            disabled={saving}
                            onClick={() =>
                              handleDelete(resource)
                            }
                          >
                            Delete
                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </main>

    </div>
  );
}