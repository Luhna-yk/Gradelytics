// pages/LoginPage.js — Role-aware login
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ROLES = [
  { value: 'student', label: 'Student', icon: '◎' },
  { value: 'teacher', label: 'Teacher', icon: '◈' },
  { value: 'admin', label: 'Admin', icon: '⬡' },
];

export default function LoginPage() {
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const selectedRole = ROLES.find(r => r.value === role);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password, role);
      toast.success('Welcome back!');
      if (role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px 16px 60px', position: 'relative' }}>
      <div className="bg-shape bg-shape-1" style={{ opacity: 0.3 }}></div>
      <div className="bg-shape bg-shape-2" style={{ opacity: 0.3 }}></div>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 240px)' }}>
        <div className="auth-card glass-panel animate-fade-up" style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 10 }}>

          <div style={{ textAlign: 'center', marginBottom: '1.8rem' }}>
            <div className="auth-icon"><i style={{ fontStyle: 'normal' }}>⬡</i></div>
            <h2 style={{ marginBottom: '0.4rem' }}>Sign in</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>AI-powered student performance analytics</p>
          </div>

          {/* Role Selector */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '1.5rem' }}>
            {ROLES.map(r => (
              <button key={r.value} type="button" onClick={() => setRole(r.value)}
                style={{ borderRadius: '16px', padding: '0.8rem 0.5rem', border: role === r.value ? '2px solid var(--primary)' : '2px solid rgba(240,98,146,0.2)', background: role === r.value ? 'var(--primary-light)' : 'rgba(255,255,255,0.5)', color: role === r.value ? 'var(--primary-dark)' : 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.3s ease', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}
              >
                <div style={{ fontSize: '1.2rem' }}>{r.icon}</div>
                <div style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', fontFamily: "'Outfit', sans-serif" }}>{r.label}</div>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Email</label>
              <input className="form-control" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Password</label>
              <input className="form-control" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '0.8rem', fontSize: '1rem', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Signing in...' : `Sign in as ${selectedRole.label} →`}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.2rem', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 0 }}>
            No account?{' '}
            <Link to="/register" className="text-primary" style={{ textDecoration: 'none', fontWeight: 600 }}>Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
