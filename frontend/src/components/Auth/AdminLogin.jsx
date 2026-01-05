import React, { useState } from 'react';
import logo from '../assets/logo.png';

export default function AdminLogin({ onLoginLink, onLoggedIn }) {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Admin login failed');
      } else {
        localStorage.setItem('token', data.token);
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
        <div style={styles.logoContainer}>
          <img src={logo} alt="logo" style={styles.logo} />
          <h2 style={styles.title}>Admin Login</h2>
        </div>

        <form onSubmit={submit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Admin Name</label>
            <input
              style={styles.input}
              placeholder="Enter admin name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <input
              style={styles.input}
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? 'Signing In...' : 'Admin Sign In'}
          </button>
        </form>

        {error && <div style={styles.errorText}>{error}</div>}

        <div style={styles.signupLink}>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onLoginLink('signin');
            }}
            style={styles.signupAnchor}
          >
            User Login
          </a>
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
  button: {
    backgroundColor: '#dc2626', // Red for admin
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
  signupLink: {
    marginTop: 16,
    fontSize: 14,
    color: '#4b5563',
  },
  signupAnchor: {
    color: '#2563eb',
    fontWeight: 500,
    textDecoration: 'none',
  },
};
