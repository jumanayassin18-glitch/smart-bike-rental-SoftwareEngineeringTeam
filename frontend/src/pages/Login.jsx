import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export default function Login() {
  const { isAuthenticated, isAdmin, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const registrationMessage = location.state?.registeredMessage || '';

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/stats' : '/stations'} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/auth/login', {
        email: email.trim(),
        password,
      });

      const { token, user } = response.data || {};
      const loggedInUser = login(token, user);

      if (!loggedInUser) {
        setError('Received an invalid authentication token from the server.');
        return;
      }

      const targetPath =
        loggedInUser.role === 'admin' ? '/admin/stats' : '/stations';
      navigate(targetPath, { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Unable to sign in. Please check that the backend server is running.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="login-page">
      <div className="login-card card">
        <div className="login-brand">
          <div className="login-logo" aria-hidden="true">
            SB
          </div>
          <h1>Sign in</h1>
          <p>Access your Smart Bike Rental account</p>
        </div>

        {registrationMessage && (
          <div className="alert alert-success" role="status">
            {registrationMessage}
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary login-submit"
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="login-footer">
          New rider? <Link to="/register">Create account</Link>
        </p>
      </div>
    </section>
  );
}
