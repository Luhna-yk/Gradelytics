import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function PublicNavbar() {
  const navigate = useNavigate();

  return (
    <nav className="navbar-glass" style={{ position: 'sticky', top: 0, zIndex: 1000, display: 'flex', alignItems: 'center', height: 70 }}>
      <div style={{ width: '100%', maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        
        <Link to="/" className="navbar-brand" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <i style={{ fontSize: 26, fontStyle: 'normal', color: 'var(--primary)' }}>⬡</i>
          <span>gradelytics</span>
        </Link>

        <div style={{ display: 'flex', gap: 4 }}>
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/how-it-works" className="nav-link">Guide</Link>
          <Link to="/features" className="nav-link">Features</Link>
          <Link to="/about" className="nav-link">About</Link>
          <Link to="/vision" className="nav-link">Vision</Link>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Try Anonymously */}
          <button
            onClick={() => navigate('/try')}
            style={{
              background: 'none',
              border: '2px dashed var(--primary)',
              color: 'var(--primary)',
              borderRadius: 50,
              padding: '0.4rem 1rem',
              fontSize: '0.8rem',
              fontWeight: 600,
              fontFamily: "'Outfit', sans-serif",
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              letterSpacing: '0.02em',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-light)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
          >
            👻 Try Anonymously
          </button>
          <Link to="/login" className="nav-link" style={{ fontWeight: 600 }}>Login</Link>
          <button className="btn-primary" style={{ padding: '0.45rem 1.2rem', fontSize: '0.9rem' }} onClick={() => navigate('/register')}>Sign Up</button>
        </div>
      </div>
    </nav>
  );
}
