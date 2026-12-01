import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  CalendarCheck,
  Droplet,
  Eye,
  EyeOff,
  Lock,
  Mail,
  TrendingUp,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Name must be at least 2 characters long.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-split">
      <aside className="auth-hero">
        <div className="brand" style={{ color: '#fff' }}>
          <span className="brand-badge">
            <Droplet size={18} />
          </span>
          <span>Sweety</span>
        </div>

        <div>
          <h2 className="auth-hero-title">
            Keep a clear daily log of your sugar levels.
          </h2>
          <p className="auth-hero-sub">
            Create your personal account in seconds. Your readings are private
            to you and validated automatically.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature">
              <span className="auth-feature-icon">
                <CalendarCheck size={18} />
              </span>
              <div>
                <h3>Smart Daily Validation</h3>
                <p>Prevents duplicate slots, future dates, and invalid values.</p>
              </div>
            </div>
            <div className="auth-feature">
              <span className="auth-feature-icon">
                <Activity size={18} />
              </span>
              <div>
                <h3>Instant Summary Stats</h3>
                <p>Track Daily, Month-to-Date, and Previous Month averages.</p>
              </div>
            </div>
            <div className="auth-feature">
              <span className="auth-feature-icon">
                <TrendingUp size={18} />
              </span>
              <div>
                <h3>Visual Progress</h3>
                <p>Color-coded readings and interactive monthly trend charts.</p>
              </div>
            </div>
          </div>
        </div>

        <p style={{ fontSize: '0.82rem', color: '#99f6e4' }}>
          Sweety Blood Glucose Tracker
        </p>
      </aside>

      <main className="auth-pane">
        <div className="card auth-card">
          <div className="auth-header">
            <div className="brand" style={{ marginBottom: '1rem' }}>
              <span className="brand-badge">
                <Droplet size={18} />
              </span>
              <span>Sweety</span>
            </div>
            <h1 className="page-title">Create your account</h1>
            <p className="page-subtitle">
              Start tracking your blood glucose readings today
            </p>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="register-name">Full Name</label>
              <div className="input-wrap">
                <User size={16} className="input-icon" />
                <input
                  id="register-name"
                  type="text"
                  className="form-control input-with-icon"
                  placeholder="Arounesh"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="register-email">Email</label>
              <div className="input-wrap">
                <Mail size={16} className="input-icon" />
                <input
                  id="register-email"
                  type="email"
                  className="form-control input-with-icon"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="register-password">Password</label>
              <div className="input-wrap">
                <Lock size={16} className="input-icon" />
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control input-with-icon input-with-toggle"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.25rem' }}
              disabled={submitting}
            >
              {submitting ? 'Creating account...' : 'Sign up'}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account? <Link to="/login">Log in</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
