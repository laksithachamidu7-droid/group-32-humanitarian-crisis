import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

import {
  useAuth,
  getDashboardPath
} from '../context/AuthContext';

export default function SignIn() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const user = await login(
        form.email.trim(),
        form.password
      );

      navigate(getDashboardPath(user.role), {
        replace: true
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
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
            Welcome back
          </div>

          <div className="auth-sub">
            Sign in to your RELIEF AI account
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
              htmlFor="signin-email"
            >
              Email address
            </label>

            <input
              id="signin-email"
              className="form-input"
              type="email"
              value={form.email}
              placeholder="you@example.com"
              autoComplete="email"
              maxLength={255}
              required
              onChange={e => {
                setForm(previous => ({
                  ...previous,
                  email: e.target.value
                }));
                setError('');
              }}
            />

          </div>

          <div className="form-group">

            <label
              className="form-label"
              htmlFor="signin-password"
            >
              Password
            </label>

            <input
              id="signin-password"
              className="form-input"
              type="password"
              value={form.password}
              placeholder="Enter your password"
              autoComplete="current-password"
              maxLength={100}
              required
              onChange={e => {
                setForm(previous => ({
                  ...previous,
                  password: e.target.value
                }));
                setError('');
              }}
            />

          </div>

          <button
            type="submit"
            className="btn btn-teal btn-full btn-lg"
            disabled={loading}
          >
            {loading
              ? 'Signing in...'
              : 'Sign In →'}
          </button>

        </form>

        <hr className="divider" />

        <p className="text-center text-sm text-muted">

          Don't have an account?{' '}

          <Link
            to="/register"
            className="text-teal font-bold"
            style={{ textDecoration: 'underline' }}
          >
            Register here
          </Link>

        </p>

        <p className="text-center text-sm text-muted mt-1">

          Want to become a volunteer?{' '}

          <Link
            to="/volunteer-register"
            className="text-teal font-bold"
          >
            Join us
          </Link>

        </p>

      </div>

    </div>
  );
}