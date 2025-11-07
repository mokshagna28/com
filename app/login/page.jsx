'use client'
import { useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      localStorage.setItem('token', data.token);
      setSuccess('Logged in successfully');
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display:'flex', alignItems:'center', justifyContent:'center', background: 'linear-gradient(180deg,#0f172a,#001529)', color:'#fff' }}>
      <div style={{ width: '100%', maxWidth: '420px', padding: '32px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', boxShadow:'0 10px 30px rgba(2,6,23,0.6)'}}>
        <h2 style={{ marginBottom: '8px', fontSize: '22px' }}>Welcome back</h2>
        <p style={{ marginTop:0, marginBottom:20, color:'rgba(255,255,255,0.7)' }}>Sign in to continue to GoCart</p>
        <form onSubmit={submit}>
          <label style={{display:'block', fontSize:12, color:'rgba(255,255,255,0.75)'}}>Email</label>
          <input required value={email} onChange={(e)=>setEmail(e.target.value)} type="email" style={{width:'100%', padding:'10px 12px', margin:'8px 0 14px', borderRadius:8, border:'1px solid rgba(255,255,255,0.08)', background:'rgba(255,255,255,0.03)', color:'#fff'}} />
          <label style={{display:'block', fontSize:12, color:'rgba(255,255,255,0.75)'}}>Password</label>
          <input required value={password} onChange={(e)=>setPassword(e.target.value)} type="password" style={{width:'100%', padding:'10px 12px', margin:'8px 0 18px', borderRadius:8, border:'1px solid rgba(255,255,255,0.08)', background:'rgba(255,255,255,0.03)', color:'#fff'}} />
          <button disabled={loading} type="submit" style={{width:'100%', padding:'10px 12px', borderRadius:8, background:'#06b6d4', border:'none', color:'#052f36', fontWeight:600}}> {loading ? 'Signing in...' : 'Sign in'} </button>
        </form>
        {error && <div style={{marginTop:12, color:'#ffcccc'}}>{error}</div>}
        {success && <div style={{marginTop:12, color:'#bbf7d0'}}>{success}</div>}
      </div>
    </div>
  );
}
