import React, { useState } from 'react';

export default function Login({ onLoginLink, onLoggedIn }){
  const [credential, setCredential] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const r = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential, password })
      });
      const j = await r.json();
      if (!r.ok) return setError(j.error || 'Login failed');
      localStorage.setItem('token', j.token);
      onLoggedIn && onLoggedIn(j.user);
    } catch (e) { setError(e.message); }
  };

  return (
    <div className="auth-card">
      <img src="/logo192.png" alt="logo" style={{width:80,marginBottom:16}}/>
      <form onSubmit={submit}>
        <input placeholder="Email or Phone" value={credential} onChange={e=>setCredential(e.target.value)} required />
        <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
        <button type="submit">Sign in</button>
      </form>
      {error && <div className="error">{error}</div>}
      <div style={{marginTop:10}}>Create new account! <a href="#" onClick={e=>{e.preventDefault(); onLoginLink('signup');}}>Signup</a></div>
    </div>
  );
}