import React, { useState } from 'react';
import logo from '../assets/logo.png';

export default function ForgotPassword({ onBack }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to send OTP');
      } else {
        setMessage('OTP sent to your email. Please check your inbox.');
        // Optionally, navigate to verify OTP
        setTimeout(() => onBack('verify-otp'), 2000);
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
          <h2 style={styles.title}>Forgot Password</h2>
        </div>

        <form onSubmit={submit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email</label>
            <input
              style={styles.input}
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? 'Sending...' : 'Send OTP'}
          </button>
        </form>

        {message && <div style={styles.messageText}>{message}</div>}
        {error && <div style={styles.errorText}>{error}</div>}

        <div style={styles.backLink}>
          <a href="#" onClick={(e) => { e.preventDefault(); onBack('signin'); }} style={styles.backAnchor}>
            Back to Login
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
  messageText: {
    color: '#059669',
    fontSize: 12,
    marginTop: 10,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 12,
    marginTop: 10,
  },
  backLink: {
    marginTop: 16,
  },
  backAnchor: {
    color: '#2563eb',
    fontWeight: 500,
    textDecoration: 'none',
  },
};
