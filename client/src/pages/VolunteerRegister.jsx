import { useState } from 'react';
import {
  useNavigate,
  Link,
  useLocation
} from 'react-router-dom';

import { register } from '../services/authService';

export default function VolunteerRegister() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: location.pathname === '/volunteer-register'
      ? 'Volunteer'
      : 'Victim'
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function set(field, value) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }));

    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,100}$/.test(form.password)) {
      setError(
        'Password must contain at least 8 characters, uppercase, lowercase, a number and a special character.'
      );
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        password: form.password,
        role: form.role
      });

      setSubmitted(true);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="auth-page">
        <div className="auth-card text-center">

          <div style={{ fontSize: '3rem' }}>✅</div>

          <h2>Registration Successful!</h2>

          <p style={{ margin: '1rem 0' }}>
            Your RELIEF AI account has been created.
          </p>

          <button
            className="btn btn-teal btn-full"
            onClick={() => navigate('/sign-in')}
          >
            Sign In →
          </button>

          <button
            className="btn btn-ghost btn-full"
            style={{ marginTop: '0.6rem' }}
            onClick={() => navigate('/')}
          >
            Back to Home
          </button>

        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-logo">

          <div style={{
            width: 52,
            height: 52,
            borderRadius: 14,
            background: 'linear-gradient(135deg, var(--teal), var(--navy))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '1.5rem',
            margin: '0 auto 0.75rem'
          }}>
            🛡️
          </div>

          <div className="auth-title">
            Create Account
          </div>

          <div className="auth-sub">
            Join the RELIEF AI network
          </div>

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

        <form onSubmit={handleSubmit}>

          <div className="form-group">

            <label
              className="form-label"
              htmlFor="register-role"
            >
              Account Type
            </label>

            <select
              id="register-role"
              className="form-select"
              value={form.role}
              onChange={e => set('role', e.target.value)}
            >
              <option value="Victim">Citizen</option>
              <option value="Volunteer">Volunteer</option>
              <option value="Donor">Donor</option>
            </select>

          </div>

          {[
            ['fullName', 'Full Name', 'text', 100, 'name'],
            ['email', 'Email Address', 'email', 255, 'email'],
            ['phone', 'Phone Number', 'tel', 20, 'tel'],
            ['password', 'Password', 'password', 100, 'new-password'],
            ['confirmPassword', 'Confirm Password', 'password', 100, 'new-password']
          ].map(([field, label, type, maxLength, autoComplete]) => (

            <div className="form-group" key={field}>

              <label
                className="form-label"
                htmlFor={field}
              >
                {label}

                {field !== 'phone' && (
                  <span className="req"> *</span>
                )}
              </label>

              <input
                id={field}
                className="form-input"
                type={type}
                value={form[field]}
                maxLength={maxLength}
                autoComplete={autoComplete}
                required={field !== 'phone'}
                onChange={e => set(field, e.target.value)}
              />

              {field === 'password' && (
                <span className="form-hint">
                  Minimum 8 characters with uppercase,
                  lowercase, number and special character.
                </span>
              )}

            </div>

          ))}

          <button
            type="submit"
            className="btn btn-teal btn-full btn-lg"
            disabled={loading}
          >
            {loading
              ? 'Creating account...'
              : 'Create Account →'}
          </button>

        </form>

        <hr className="divider" />

        <p className="text-center text-sm text-muted">
          Already registered?{' '}

          <Link
            to="/sign-in"
            className="text-teal font-bold"
          >
            Sign In
          </Link>
        </p>

      </div>
    </div>
  );
}