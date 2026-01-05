// frontend/src/components/Auth/Login.jsx
import React, { useState } from 'react';
import logo from '../assets/logo.png'; // correct import for logo

export default function Login({ onLoginLink, onLoggedIn }) {
  const [credential, setCredential] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Login failed');
      } else {
        localStorage.setItem('token', data.token);
        if (rememberMe) {
          localStorage.setItem('rememberMe', 'true');
        } else {
          localStorage.removeItem('rememberMe');
        }
        onLoggedIn && onLoggedIn(data.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logoContainer}>
          <img src={logo} alt="logo" style={styles.logo} />
          <h2 style={styles.title}>Welcome Back</h2>
        </div>

        <form onSubmit={submit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email or Phone</label>
            <input
              style={styles.input}
              placeholder="Enter your email or phone"
              value={credential}
              onChange={(e) => setCredential(e.target.value)}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <input
              style={styles.input}
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div style={styles.rememberMeContainer}>
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span style={styles.rememberMeText}>Remember me</span>
          </div>

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {error && <div style={styles.errorText}>{error}</div>}

        <div style={styles.links}>
          <div style={styles.signupLink}>
            Don’t have an account?{' '}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                onLoginLink('signup');
              }}
              style={styles.signupAnchor}
            >
              Create one
            </a>
          </div>
          <div style={styles.forgotLink}>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                onLoginLink('forgot-password');
              }}
              style={styles.forgotAnchor}
            >
              Forgot Password?
            </a>
          </div>
          <div style={styles.adminLink}>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                onLoginLink('admin-login');
              }}
              style={styles.adminAnchor}
            >
              Admin Login
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#e0f2fe',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 24,
    width: '90%',
    maxWidth: 320,
    boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
    textAlign: 'center',
  },
  logoContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: 16,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 21,
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  form: {
    textAlign: 'left',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    display: 'block',
    fontSize: 12,
    fontWeight: 500,
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    width: '100%',
    border: '1px solid #d1d5db',
    borderRadius: 6,
    padding: 12,
    backgroundColor: '#f9fafb',
    fontSize: 14,
    color: '#111827',
    outline: 'none',
    boxSizing: 'border-box',
  },
  rememberMeContainer: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: 16,
  },
  rememberMeText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#4b5563',
  },
  button: {
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    padding: 14,
    borderRadius: 6,
    fontWeight: 'bold',
    fontSize: 16,
    width: '100%',
    cursor: 'pointer',
  },
  errorText: {
    color: '#dc2626',
    fontSize: 12,
    marginTop: 10,
  },
  links: {
    marginTop: 16,
  },
  signupLink: {
    fontSize: 14,
    color: '#4b5563',
  },
  signupAnchor: {
    color: '#2563eb',
    fontWeight: 500,
    textDecoration: 'none',
  },
  forgotLink: {
    marginTop: 8,
    fontSize: 14,
    color: '#4b5563',
  },
  forgotAnchor: {
    color: '#2563eb',
    fontWeight: 500,
    textDecoration: 'none',
  },
  adminLink: {
    marginTop: 8,
    fontSize: 14,
    color: '#4b5563',
  },
  adminAnchor: {
    color: '#dc2626',
    fontWeight: 500,
    textDecoration: 'none',
  },
};
