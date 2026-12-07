import React from 'react';
import { useNavigate } from 'react-router-dom';

const values = [
  { icon: '🎯', title: 'Precision', iconClass: 'pink', desc: 'Data is only as good as its accuracy. We prioritize rigorous analytical models that you can trust.' },
  { icon: '🌐', title: 'Accessibility', iconClass: 'teal', desc: 'Insights should be understandable by everyone, not just data scientists or researchers.' },
  { icon: '💡', title: 'Empowerment', iconClass: 'orange', desc: "We don't just show problems — we provide the path to solutions and actionable next steps." },
];

export default function VisionPage() {
  const navigate = useNavigate();
  return (
    <div style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="bg-shape bg-shape-1" style={{ opacity: 0.4 }}></div>
      <div className="bg-shape bg-shape-2" style={{ opacity: 0.4 }}></div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '70px 24px 100px', position: 'relative', zIndex: 1 }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <div style={badge}>Our Vision & Mission</div>
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, marginBottom: 16 }}>
            Empowering the{' '}
            <span style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Next Generation
            </span>{' '}
            of Learners
          </h1>
          <p style={{ fontSize: 17, color: 'var(--text-muted)', maxWidth: 600, margin: '0 auto', lineHeight: 1.7 }}>
            We believe every student has the potential to excel when provided with the right insights at the right time.
          </p>
        </div>

        {/* Vision / Mission Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, marginBottom: 60 }}>
          <div className="glass-panel" style={{ padding: '2.5rem' }}>
            <div style={{ fontSize: 48, marginBottom: 20 }}>🌐</div>
            <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.5rem', marginBottom: 16, color: 'var(--text-dark)' }}>Our Vision</h2>
            <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.8, margin: 0 }}>
              To redefine the educational landscape through AI. We envision a world where academic data is not just a record of the past, but a map for the future. By bridging the gap between performance and potential, we aim to make personalized education accessible to students worldwide.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '2.5rem', background: 'linear-gradient(135deg, var(--primary-light), rgba(255,244,248,0.95))', border: '2px solid rgba(240,98,146,0.25)' }}>
            <div style={{ fontSize: 48, marginBottom: 20 }}>🚀</div>
            <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.5rem', marginBottom: 16, color: 'var(--text-dark)' }}>Our Mission</h2>
            <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.8, margin: 0 }}>
              To increase student success rates through personalized learning pathways and predictive analytics. We strive to provide educators with the tools they need to intervene early and students with the clarity they need to take ownership of their academic journey.
            </p>
          </div>
        </div>

        {/* Core Values */}
        <div style={{ marginBottom: 60 }}>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.8rem', textAlign: 'center', marginBottom: 40 }}>Our Core Values</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {values.map((v, i) => (
              <div key={i} className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
                <div className={`stat-icon ${v.iconClass}`} style={{ width: 60, height: 60, fontSize: '1.8rem', borderRadius: 18, margin: '0 auto 1rem' }}>{v.icon}</div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1.1rem', marginBottom: 10, color: 'var(--text-dark)' }}>{v.title}</div>
                <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.7, margin: 0 }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Roadmap Strip */}
        <div className="glass-panel" style={{ padding: '2.5rem', background: 'linear-gradient(135deg, var(--primary-light), rgba(255,244,248,0.9))', marginBottom: 50 }}>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.4rem', textAlign: 'center', marginBottom: 32 }}>Our Roadmap 🗺️</h2>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
            {[
              { phase: 'Phase 1', title: 'Core Analytics', status: 'done', desc: 'Attendance, grades & predictions' },
              { phase: 'Phase 2', title: 'AI Feedback', status: 'done', desc: 'Teacher–student loop with AI' },
              { phase: 'Phase 3', title: 'Mobile App', status: 'soon', desc: 'iOS & Android companion' },
              { phase: 'Phase 4', title: 'Institution Suite', status: 'planned', desc: 'Full school management' },
            ].map((r, i) => (
              <div key={i} style={{ flex: 1, minWidth: 140, textAlign: 'center' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: r.status === 'done' ? 'var(--primary)' : r.status === 'soon' ? 'var(--secondary, #FF9800)' : 'rgba(255,255,255,0.7)', border: '3px solid ' + (r.status === 'done' ? 'var(--primary)' : r.status === 'soon' ? 'var(--secondary, #FF9800)' : 'var(--primary-light)'), display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px', fontSize: 16, color: r.status === 'done' || r.status === 'soon' ? '#fff' : 'var(--text-muted)' }}>
                  {r.status === 'done' ? '✓' : r.status === 'soon' ? '⚡' : '○'}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{r.phase}</div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-dark)', marginBottom: 4 }}>{r.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div style={{ textAlign: 'center' }}>
          <button className="btn-primary" style={{ padding: '0.85rem 2.5rem', fontSize: '1rem', marginRight: 12 }} onClick={() => navigate('/register')}>Join the Movement →</button>
          <button className="btn-outline-primary" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }} onClick={() => navigate('/about')}>Learn About Us</button>
        </div>
      </div>
    </div>
  );
}

const badge = { display: 'inline-block', padding: '6px 16px', background: 'var(--primary-light)', color: 'var(--primary-dark)', borderRadius: 30, fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 20, fontFamily: "'Outfit', sans-serif" };
