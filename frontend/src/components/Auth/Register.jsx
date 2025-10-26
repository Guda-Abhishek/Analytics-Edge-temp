import React, { useState } from 'react';

export default function Register({ onLoginLink, onLoggedIn }){
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const r = await fetch("http://localhost:5000/api/auth/register", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, phone, password })
      });
      const j = await r.json();
      if (!r.ok) return setError(j.error || 'Registration failed');
      localStorage.setItem('token', j.token);
      onLoggedIn && onLoggedIn(j.user);
    } catch (e) { setError(e.message); }
  };

  return (
    <div className="auth-card">
      <img src="/logo192.png" alt="logo" style={{width:80,marginBottom:16}}/>
      <form onSubmit={submit}>
        <input placeholder="Full name" value={fullName} onChange={e=>setFullName(e.target.value)} required />
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <input placeholder="Phone number" value={phone} onChange={e=>setPhone(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
        <button type="submit">Create account</button>
      </form>
      {error && <div className="error">{error}</div>}
      <div style={{marginTop:10}}>Already have account! <a href="#" onClick={e=>{e.preventDefault(); onLoginLink('signin');}}>Sign in</a></div>
    </div>
  );
}