import React from 'react';
import { Link } from 'react-router-dom';

export default function PublicFooter() {
  return (
    <footer style={{
      background: 'rgba(255,255,255,0.7)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderTop: '1px solid rgba(240,98,146,0.15)',
      padding: '60px 0 30px',
      marginTop: 'auto',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', justifyContent: 'space-between', gap: 60, flexWrap: 'wrap' }}>
        
        {/* Brand */}
        <div style={{ maxWidth: 300 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <span style={{ fontSize: 26, color: 'var(--primary, #F06292)' }}>⬡</span>
            <span className="navbar-brand" style={{ fontSize: '1.3rem' }}>gradelytics</span>
          </div>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.7, margin: 0 }}>
            AI-Powered Student Performance Analytics. Helping educators and students unlock their full potential.
          </p>
          <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
            <span style={{ display: 'inline-block', padding: '4px 12px', background: 'var(--primary-light)', color: 'var(--primary-dark)', borderRadius: 20, fontSize: 11, fontWeight: 700, fontFamily: "'Outfit', sans-serif", letterSpacing: '0.05em' }}>AI POWERED</span>
            <span style={{ display: 'inline-block', padding: '4px 12px', background: '#FFF3E0', color: '#E65100', borderRadius: 20, fontSize: 11, fontWeight: 700, fontFamily: "'Outfit', sans-serif", letterSpacing: '0.05em' }}>ANALYTICS</span>
          </div>
        </div>

        {/* Links */}
        <div style={{ display: 'flex', gap: 80, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h4 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-dark)', marginBottom: 4 }}>Product</h4>
            <Link to="/features" className="nav-link" style={{ padding: '0', fontSize: 14 }}>Features</Link>
            <Link to="/dashboard" className="nav-link" style={{ padding: '0', fontSize: 14 }}>Dashboard</Link>
            <Link to="/predict" className="nav-link" style={{ padding: '0', fontSize: 14 }}>Predictions</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h4 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-dark)', marginBottom: 4 }}>Company</h4>
            <Link to="/about" className="nav-link" style={{ padding: '0', fontSize: 14 }}>About Us</Link>
            <Link to="/vision" className="nav-link" style={{ padding: '0', fontSize: 14 }}>Vision</Link>
            <Link to="/contact" className="nav-link" style={{ padding: '0', fontSize: 14 }}>Contact</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h4 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-dark)', marginBottom: 4 }}>Resources</h4>
            <Link to="/blog" className="nav-link" style={{ padding: '0', fontSize: 14 }}>Blog</Link>
            <Link to="/support" className="nav-link" style={{ padding: '0', fontSize: 14 }}>Support</Link>
            <Link to="/privacy" className="nav-link" style={{ padding: '0', fontSize: 14 }}>Privacy Policy</Link>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ maxWidth: 1200, margin: '40px auto 0', padding: '20px 24px 0', borderTop: '1px solid rgba(240,98,146,0.12)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
        <p style={{ margin: 0 }}>© {new Date().getFullYear()} Gradelytics. All rights reserved.</p>
        <div style={{ display: 'flex', gap: 8 }}>
          <span style={{ color: 'var(--primary)' }}>♥</span> Made with care for learners
        </div>
      </div>
    </footer>
  );
}
