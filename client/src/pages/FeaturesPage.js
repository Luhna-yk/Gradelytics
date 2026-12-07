import React from 'react';
import { useNavigate } from 'react-router-dom';

const features = [
  { title: 'Performance Analysis', desc: 'Deep-dive into every subject. Compare scores with averages and find pinpoint areas for growth.', icon: '📊', iconClass: 'pink' },
  { title: 'Trend Detection', desc: 'Visualize progress over semesters. Our AI identifies upward climbs or slipping subjects early.', icon: '📈', iconClass: 'teal' },
  { title: 'Attendance Tracking', desc: 'See exactly how missed lectures impact your probability of success with real data.', icon: '📅', iconClass: 'orange' },
  { title: 'Weak/Strong Subjects', desc: 'Automatic AI-driven categorization of your academic profile. Focus time where it matters most.', icon: '🎯', iconClass: 'pink' },
  { title: 'Predictive Insights', desc: 'Forecasting models predict your final GPA and subject grades with up to 90% accuracy.', icon: '🔮', iconClass: 'teal' },
  { title: 'Personalized Feedback', desc: 'Teacher-to-student feedback integrated directly into your performance charts for context.', icon: '💬', iconClass: 'orange' },
];

export default function FeaturesPage() {
  const navigate = useNavigate();
  return (
    <div style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="bg-shape bg-shape-1" style={{ opacity: 0.4 }}></div>
      <div className="bg-shape bg-shape-2" style={{ opacity: 0.4 }}></div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '70px 24px 100px', position: 'relative', zIndex: 1 }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <div style={badge}>Core Features</div>
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, marginBottom: 16 }}>
            Tools Designed for{' '}
            <span style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Academic Mastery
            </span>
          </h1>
          <p style={{ fontSize: 17, color: 'var(--text-muted)', maxWidth: 600, margin: '0 auto', lineHeight: 1.7 }}>
            Explore the suite of AI-driven tools that make Gradelytics the standard for modern education.
          </p>
        </div>

        {/* Feature Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, marginBottom: 70 }}>
          {features.map((f, i) => (
            <div key={i} className="glass-panel" style={{ padding: '1.8rem' }}>
              <div className={`stat-icon ${f.iconClass}`} style={{ width: 56, height: 56, fontSize: '1.6rem', borderRadius: 16, marginBottom: '1rem' }}>{f.icon}</div>
              <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1.1rem', marginBottom: 10 }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.7, margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA Strip */}
        <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem 2rem', background: 'linear-gradient(135deg, var(--primary-light), rgba(255,244,248,0.95))' }}>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.8rem', marginBottom: 12 }}>Ready to see it in action? 🚀</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 28, fontSize: '1rem' }}>Join thousands of students and educators transforming their academic experience.</p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '1rem' }} onClick={() => navigate('/register')}>Start Analyzing Now →</button>
            <button className="btn-outline-primary" style={{ padding: '0.8rem 2rem', fontSize: '1rem' }} onClick={() => navigate('/try')}>👻 Try Anonymously</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const badge = { display: 'inline-block', padding: '6px 16px', background: 'var(--primary-light)', color: 'var(--primary-dark)', borderRadius: 30, fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 20, fontFamily: "'Outfit', sans-serif" };
