import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div style={{ overflow: 'hidden', position: 'relative' }}>
      {/* Decorative blobs */}
      <div className="bg-shape bg-shape-1" style={{ opacity: 0.6 }}></div>
      <div className="bg-shape bg-shape-2" style={{ opacity: 0.6 }}></div>

      {/* ── Hero Section ── */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '100px 24px', display: 'flex', alignItems: 'center', gap: 60, position: 'relative', zIndex: 1 }}>
        <div style={{ flex: 1 }}>
          {/* Badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', background: 'var(--primary-light)', color: 'var(--primary-dark)', borderRadius: 30, fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 28, fontFamily: "'Outfit', sans-serif" }}>
            <span style={{ color: 'var(--primary)' }}>⬡</span> AI-Powered Academic Intelligence
          </div>

          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 800, lineHeight: 1.1, color: 'var(--text-dark)', marginBottom: 24, letterSpacing: '-0.02em' }}>
            Master Your Grades with{' '}
            <span style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Precision Analytics
            </span>
          </h1>

          <p style={{ fontSize: 18, color: 'var(--text-muted)', lineHeight: 1.7, maxWidth: 520, marginBottom: 40 }}>
            Gradelytics transforms raw academic data into actionable insights. Track trends, identify weaknesses, and predict future performance with state-of-the-art AI.
          </p>

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <button className="btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }} onClick={() => navigate('/register')}>
              Get Started for Free →
            </button>
            <button className="btn-outline-primary" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }} onClick={() => navigate('/features')}>
              Explore Features
            </button>
          </div>

          {/* Social proof strip */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 40 }}>
            <div style={{ display: 'flex' }}>
              {['◎', '◈', '⬡', '◎', '◈'].map((icon, i) => (
                <div key={i} style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, marginLeft: i > 0 ? -10 : 0, border: '2px solid #fff' }}>{icon}</div>
              ))}
            </div>
            <div>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-dark)' }}>Smart Learning</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Starts Here</div>
            </div>
          </div>
        </div>

        {/* Hero Visual */}
        <div style={{ flex: 1, position: 'relative', height: 420, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {/* Main card */}
          <div className="glass-panel" style={{ position: 'absolute', width: 260, top: 30, left: 20, padding: 24 }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>Academic Progress</div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 90, marginBottom: 14 }}>
              {[40, 65, 50, 85, 72, 90].map((h, i) => (
                <div key={i} style={{ flex: 1, height: `${h}%`, background: i % 2 === 0 ? 'var(--primary)' : 'var(--primary-dark)', borderRadius: '4px 4px 0 0', opacity: 0.9 }} />
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: "'Outfit', sans-serif" }}>
              <span>Q1</span><span>Q2</span><span>Q3</span><span>Q4</span>
            </div>
          </div>

          {/* Score circle card */}
          <div className="glass-panel" style={{ position: 'absolute', width: 180, top: 130, right: 10, padding: '1.2rem', textAlign: 'center' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-light), #FFE0EB)', border: '3px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: 22, fontWeight: 800, color: 'var(--primary-dark)', fontFamily: "'Outfit', sans-serif" }}>89%</div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Success Rate</div>
          </div>

          {/* Prediction badge */}
          <div className="glass-panel" style={{ position: 'absolute', bottom: 40, left: 30, padding: '0.8rem 1.2rem', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="stat-icon pink" style={{ width: 36, height: 36, fontSize: '1rem', borderRadius: 10 }}>🤖</div>
            <div>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-dark)' }}>AI Prediction Active</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Updated 2 min ago</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Feature Highlights ── */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 24px 120px', position: 'relative', zIndex: 1 }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', fontWeight: 800, marginBottom: 12 }}>Built for Excellence</h2>
          <p style={{ fontSize: 16, color: 'var(--text-muted)', maxWidth: 480, margin: '0 auto' }}>Everything you need to stay ahead of the class.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 28 }}>
          {[
            { icon: '◈', iconClass: 'pink', title: 'AI Performance Analysis', desc: 'Deep dive into your scores with AI that understands your learning patterns.' },
            { icon: '📈', iconClass: 'teal', title: 'Trend Detection', desc: 'Spot upward or downward trends before they become problems.' },
            { icon: '🎯', iconClass: 'orange', title: 'Predictive Insights', desc: 'Know your likely final grades based on current progress and historical data.' },
          ].map((f, i) => (
            <div key={i} className="glass-panel" style={{ padding: '2rem' }}>
              <div className={`stat-icon ${f.iconClass}`} style={{ marginBottom: '1.2rem', width: 52, height: 52, fontSize: '1.5rem', borderRadius: 16 }}>{f.icon}</div>
              <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1.1rem', marginBottom: 10 }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.7, margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA Strip */}
        <div className="glass-panel" style={{ marginTop: 60, padding: '2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 24, background: 'linear-gradient(135deg, var(--primary-light), rgba(255,240,245,0.9))' }}>
          <div>
            <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.4rem', marginBottom: 6 }}>Ready to boost your grades? 🚀</h3>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.95rem' }}>Join thousands of students already using AI-powered analytics.</p>
          </div>
          <button className="btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '1rem', whiteSpace: 'nowrap' }} onClick={() => navigate('/register')}>
            Start for Free →
          </button>
        </div>
      </section>
    </div>
  );
}
