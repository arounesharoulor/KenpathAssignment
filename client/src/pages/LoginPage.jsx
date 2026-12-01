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
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoCredentials() {
    setEmail('demo@sweety.app');
    setPassword('Password123!');
    setError('');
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
            Stay on top of your daily blood glucose.
          </h2>
          <p className="auth-hero-sub">
            Log up to 4 meal-timed readings per day, spot trends early, and
            review clear daily and monthly reports.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature">
              <span className="auth-feature-icon">
                <CalendarCheck size={18} />
              </span>
              <div>
                <h3>4 Structured Daily Slots</h3>
                <p>Morning (fasting), After breakfast, After lunch &amp; After dinner.</p>
              </div>
            </div>
            <div className="auth-feature">
              <span className="auth-feature-icon">
                <Activity size={18} />
              </span>
              <div>
                <h3>Daily &amp; Monthly Reports</h3>
                <p>Instant highest, lowest, average &amp; reading count summaries.</p>
              </div>
            </div>
            <div className="auth-feature">
              <span className="auth-feature-icon">
                <TrendingUp size={18} />
              </span>
              <div>
                <h3>Month-to-Date Trend Chart</h3>
                <p>Visualize glucose patterns across the month at a glance.</p>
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
            <h1 className="page-title">Welcome back</h1>
            <p className="page-subtitle">
              Log in to view your glucose readings and reports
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
              <label htmlFor="login-email">Email</label>
              <div className="input-wrap">
                <Mail size={16} className="input-icon" />
                <input
                  id="login-email"
                  type="email"
                  className="form-control input-with-icon"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <div className="input-wrap">
                <Lock size={16} className="input-icon" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control input-with-icon input-with-toggle"
                  placeholder="Enter your password"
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
              {submitting ? 'Logging in...' : 'Log in'}
            </button>
          </form>

          <div className="auth-divider">or</div>

          <button
            type="button"
            className="btn btn-ghost-primary"
            style={{ width: '100%' }}
            onClick={fillDemoCredentials}
          >
            <Sparkles size={16} />
            Use Demo Account (demo@sweety.app)
          </button>

          <div className="auth-footer">
            Don&apos;t have an account? <Link to="/register">Sign up</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
