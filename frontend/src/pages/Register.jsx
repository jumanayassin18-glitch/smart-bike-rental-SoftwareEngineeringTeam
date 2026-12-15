import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import './Register.css';

export default function Register() {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    date_of_birth: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/stats' : '/stations'} replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.full_name.trim() || !form.email.trim() || !form.password) {
      setError('Full name, email, and password are required.');
      return;
    }

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/auth/register', {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim() || null,
        date_of_birth: form.date_of_birth || null,
      });

      navigate('/login', {
        replace: true,
        state: {
          registeredMessage: 'Account created successfully! Please sign in.',
        },
      });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Registration failed. Please verify your details and try again.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="register-page">
      <div className="register-card card">
        <div className="register-header">
          <div className="register-logo" aria-hidden="true">
            SB
          </div>
          <h1>Create account</h1>
          <p>Register as a rider to start renting bikes</p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="register-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="register-full-name">Full Name *</label>
            <input
              id="register-full-name"
              name="full_name"
              type="text"
              autoComplete="name"
              placeholder="Mariam Adel"
              value={form.full_name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="register-email">Email *</label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="register-password">Password * (min. 8 characters)</label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={form.password}
              onChange={handleChange}
              required
              minLength={8}
            />
          </div>

          <div className="register-row">
            <div className="form-field">
              <label htmlFor="register-phone">Phone (optional)</label>
              <input
                id="register-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="+201000000000"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="register-dob">Date of Birth (optional)</label>
              <input
                id="register-dob"
                name="date_of_birth"
                type="date"
                value={form.date_of_birth}
                onChange={handleChange}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary register-submit"
            disabled={submitting}
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="register-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </section>
  );
}
