import React from 'react';
import { useNavigate } from 'react-router-dom';

const tech = [
  { name: 'React', desc: 'Modern Frontend', icon: '⚛️' },
  { name: 'Node.js', desc: 'Scalable Backend', icon: '🟢' },
  { name: 'MongoDB', desc: 'Flexible Data', icon: '🍃' },
  { name: 'AI / ML', desc: 'Predictive Models', icon: '🧠' },
];

export default function AboutPage() {
  const navigate = useNavigate();
  return (
    <div style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="bg-shape bg-shape-1" style={{ opacity: 0.4 }}></div>
      <div className="bg-shape bg-shape-2" style={{ opacity: 0.4 }}></div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '70px 24px 100px', position: 'relative', zIndex: 1 }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 70 }}>
          <div style={badge}>About the Project</div>
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, marginBottom: 16 }}>
            The Future of{' '}
            <span style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Academic Success
            </span>
          </h1>
          <p style={{ fontSize: 17, color: 'var(--text-muted)', maxWidth: 600, margin: '0 auto', lineHeight: 1.7 }}>
            Gradelytics was built with one goal: to empower students with the same data-driven insights used by world-class organizations.
          </p>
        </div>

        {/* Problem / Solution */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, marginBottom: 60, flexWrap: 'wrap' }}>
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>🔍</div>
            <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.4rem', marginBottom: 14, color: 'var(--text-dark)' }}>The Problem</h2>
            <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.8, margin: 0 }}>
              Traditional education often leaves students in the dark about their actual progress until it's too late. Manual tracking is tedious, and identifying subtle downward trends in specific subjects is nearly impossible without sophisticated analysis.
            </p>
            <div style={{ marginTop: 20, padding: '1rem', background: 'var(--primary-light)', borderRadius: 12, fontStyle: 'italic', color: 'var(--text-dark)', fontSize: 14, borderLeft: '3px solid var(--primary)' }}>
              "I didn't realize my attendance was affecting my Math grade until the finals."
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '2rem', background: 'linear-gradient(135deg, var(--primary-light), rgba(255,244,248,0.9))' }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>✨</div>
            <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.4rem', marginBottom: 14, color: 'var(--text-dark)' }}>The Solution</h2>
            <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.8, margin: 0 }}>
              Gradelytics provides a centralized, AI-driven dashboard that connects attendance, assignments, and test scores. By applying machine learning models, we provide early warnings and personalized recommendations to ensure every student stays on track.
            </p>
            <div style={{ marginTop: 20, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {['Early Warnings', 'AI Forecasting', 'Trend Analysis'].map((t, i) => (
                <span key={i} style={{ padding: '4px 12px', background: 'rgba(255,255,255,0.8)', borderRadius: 20, fontSize: 12, fontWeight: 700, color: 'var(--primary-dark)', fontFamily: "'Outfit', sans-serif" }}>{t}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Tech Stack */}
        <div className="glass-panel" style={{ padding: '2.5rem', marginBottom: 60 }}>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.5rem', textAlign: 'center', marginBottom: 36, color: 'var(--text-dark)' }}>Our Tech Stack</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
            {tech.map((t, i) => (
              <div key={i} style={{ textAlign: 'center', padding: '1.5rem 1rem', background: 'var(--primary-light)', borderRadius: 16 }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>{t.icon}</div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1rem', color: 'var(--text-dark)', marginBottom: 4 }}>{t.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div style={{ textAlign: 'center' }}>
          <button className="btn-primary" style={{ padding: '0.85rem 2.5rem', fontSize: '1rem', marginRight: 12 }} onClick={() => navigate('/register')}>Get Started →</button>
          <button className="btn-outline-primary" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }} onClick={() => navigate('/features')}>Explore Features</button>
        </div>
      </div>
    </div>
  );
}

const badge = { display: 'inline-block', padding: '6px 16px', background: 'var(--primary-light)', color: 'var(--primary-dark)', borderRadius: 30, fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 20, fontFamily: "'Outfit', sans-serif" };
