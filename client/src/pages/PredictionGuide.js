import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { studentsAPI } from '../services/api';
import toast from 'react-hot-toast';

const factors = [
  { icon: '📅', title: 'Attendance', range: '0% – 100%', impact: 'High', desc: 'Consistent attendance (75%+) is the foundation of regular learning patterns.' },
  { icon: '📊', title: 'Semester Subject Marks', range: '0 – 100', impact: 'Critical', desc: 'Directly reflects your mastery of current subjects. This is the #1 predictor of final results.' },
  { icon: '📝', title: 'Midterm & Test Scores', range: 'Average Score', impact: 'High', desc: 'Standardized assessment scores indicate your readiness for higher-level finals.' },
  { icon: '🎒', title: 'Previous GPA', range: '0.0 – 4.0 / 10.0', impact: 'Moderate', desc: 'Historical performance provides context for your overall academic capability.' },
  { icon: '📚', title: 'Daily Study Hours', range: '0h – 12h', impact: 'High', desc: 'The number of hours dedicated to active study outside of classroom sessions.' },
  { icon: '🧩', title: 'Assignments & Projects', range: 'Completion Rate', impact: 'Moderate', desc: 'Consistent submission of coursework shows commitment and practical understanding.' },
];

export default function PredictionGuide() {
  const navigate = useNavigate();
  const { user, authenticated } = useAuth();
  
  // Q&A State
  const [question, setQuestion] = useState('');
  const [myInquiries, setMyInquiries] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [loadingInquiries, setLoadingInquiries] = useState(false);

  useEffect(() => {
    if (authenticated && user?.role === 'student') {
      loadInquiries();
    }
  }, [authenticated, user]);

  const loadInquiries = async () => {
    setLoadingInquiries(true);
    try {
      const { data } = await studentsAPI.myInquiries();
      setMyInquiries(data.data || []);
    } catch (e) {
      console.error('Failed to load inquiries', e);
    } finally {
      setLoadingInquiries(false);
    }
  };

  const handleSendQuestion = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setSubmitting(true);
    try {
      await studentsAPI.submitInquiry(question);
      toast.success('Your question has been sent to our admin team!');
      setQuestion('');
      loadInquiries();
    } catch (err) {
      toast.error('Failed to send question');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="bg-shape bg-shape-1" style={{ opacity: 0.3 }} />
      <div className="bg-shape bg-shape-2" style={{ opacity: 0.3 }} />

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '60px 24px 100px', position: 'relative', zIndex: 1 }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <div style={badge}>System Guide</div>
          <h1 style={h1}>How AI Predicts Your Success</h1>
          <p style={subText}>
            Understand the science behind your academic forecasts and learn how to optimize your metrics for the best outcomes.
          </p>
        </div>

        {/* The Infographic Section */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 1.2fr', gap: 50, alignItems: 'center', marginBottom: 80 }}>
          <div style={{ borderRadius: 24, overflow: 'hidden', boxShadow: '0 20px 40px rgba(240,98,146,0.15)', border: '1px solid rgba(255,255,255,0.5)' }}>
            <img 
              src="/artifacts/prediction_guide_logic_1776588385657.png" 
              alt="AI Prediction Logic" 
              style={{ width: '100%', display: 'block' }} 
            />
          </div>
          <div>
            <h2 style={{ ...h2, marginBottom: 16 }}>The Prediction Engine 🧠</h2>
            <p style={{ ...p, marginBottom: 24 }}>
              Our Gradient Boosting AI analyzes millions of data points to find correlations between daily habits and academic success. It doesn't just look at grades; it understands the <strong>patterns</strong> of success.
            </p>
            <div style={{ display: 'grid', gap: 16 }}>
              {factors.slice(0, 3).map((f, i) => (
                <div key={i} className="glass-panel" style={{ padding: '12px 20px', display: 'flex', gap: 15, alignItems: 'center' }}>
                  <span style={{ fontSize: 24 }}>{f.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{f.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Data Ranges & Impact */}
        <div className="glass-panel" style={{ padding: '3rem', marginBottom: 80 }}>
          <h2 style={{ ...h2, textAlign: 'center', marginBottom: 40 }}>Basis of Calculation 🔍</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
            {factors.map((f, i) => (
              <div key={i} style={{ borderLeft: '3px solid var(--primary)', paddingLeft: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-dark)' }}>{f.icon} {f.title}</span>
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, padding: '2px 8px', borderRadius: 6, background: f.impact === 'Critical' ? '#EB5757' : f.impact === 'High' ? 'var(--primary)' : 'var(--secondary, #6C5CE7)', color: '#fff' }}>
                    {f.impact} IMPACT
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700, marginBottom: 6 }}>Ideal Range: {f.range}</div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* How to Use Section */}
        <div style={{ marginBottom: 80 }}>
          <h2 style={{ ...h2, textAlign: 'center', marginBottom: 40 }}>How to Use Gradelytics 🚀</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 30 }}>
            {[
              { step: '01', title: 'Input Data', desc: 'Log in and add your semester subjects, test scores, and assignments to your dashboard.' },
              { step: '02', title: 'Analyze', desc: 'Visit the Predict page to see your current AI forecast and subject-level insights.' },
              { step: '03', title: 'What-if?', desc: 'Use "What-if" scenarios to see how improving your marks or study hours would raise your score.' },
            ].map((s, i) => (
              <div key={i} style={{ position: 'relative', textAlign: 'center' }}>
                <div style={{ fontSize: 40, fontWeight: 900, color: 'var(--primary-light)', position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', opacity: 0.5, zIndex: -1 }}>{s.step}</div>
                <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.2rem', marginBottom: 12 }}>{s.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Q&A Section */}
        <div id="qa-section" className="glass-panel" style={{ padding: '3.5rem', background: 'linear-gradient(135deg, rgba(255,255,255,0.7), rgba(240,98,146,0.05))', border: '1px solid var(--primary-light)' }}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <h2 style={{ ...h2, marginBottom: 12 }}>Have Questions about Predictions? 💬</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>
              Ask our administrators anything about the AI model or your personal data.
            </p>
          </div>

          {!authenticated ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ fontSize: 40, marginBottom: 20 }}>🔒</div>
              <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-dark)', marginBottom: 24 }}>You must be logged in to ask a question.</p>
              <button 
                className="btn-primary" 
                style={{ padding: '0.8rem 2.5rem' }}
                onClick={() => navigate('/login')}
              >
                Log In to Continue
              </button>
            </div>
          ) : user.role !== 'student' ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              Teachers and Admins can view and respond to student inquiries. Students can ask questions here.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 40 }}>
              {/* Question Form */}
              <div>
                <h3 style={{ ...h3, marginBottom: 20 }}>Ask a Question</h3>
                <form onSubmit={handleSendQuestion}>
                  <textarea
                    style={textArea}
                    placeholder="E.g., Why did my prediction drop after I added my ICT marks? or How exact are these ranges?"
                    value={question}
                    onChange={e => setQuestion(e.target.value)}
                    required
                  />
                  <button 
                    className="btn-primary" 
                    type="submit" 
                    disabled={submitting}
                    style={{ width: '100%', padding: '1rem', marginTop: 15 }}
                  >
                    {submitting ? 'Sending...' : 'Submit Inquiry →'}
                  </button>
                </form>
              </div>

              {/* Inquiry History */}
              <div style={{ borderLeft: '1px solid rgba(240,98,146,0.15)', paddingLeft: 40 }}>
                <h3 style={{ ...h3, marginBottom: 20 }}>My Recent Inquiries</h3>
                {loadingInquiries ? <p>Loading history...</p> : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 15, maxHeight: 400, overflowY: 'auto', paddingRight: 10 }}>
                    {myInquiries.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>You haven't asked any questions yet.</p>
                    ) : (
                      myInquiries.map((iq, i) => (
                        <div key={i} style={{ padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.8)', border: '1px solid rgba(240,98,146,0.1)' }}>
                          <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-dark)' }}>Q: {iq.question}</div>
                          <div style={{ fontSize: '0.75rem', padding: '8px 12px', borderRadius: 8, background: iq.status === 'replied' ? 'rgba(39,174,96,0.08)' : 'rgba(242,153,74,0.08)', color: iq.status === 'replied' ? '#27AE60' : '#F2994A' }}>
                            {iq.status === 'replied' ? (
                              <><strong>Admin Reply:</strong> {iq.answer}</>
                            ) : (
                              'Pending administrative review...'
                            )}
                          </div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 8 }}>{new Date(iq.createdAt).toLocaleDateString()}</div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const h1 = { fontFamily: "'Outfit', sans-serif", fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800, marginBottom: 16 };
const h2 = { fontFamily: "'Outfit', sans-serif", fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-dark)' };
const h3 = { fontFamily: "'Outfit', sans-serif", fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-dark)' };
const p = { fontSize: 16, color: 'var(--text-muted)', lineHeight: 1.8, margin: 0 };
const subText = { fontSize: 18, color: 'var(--text-muted)', maxWidth: 650, margin: '0 auto', lineHeight: 1.7 };
const badge = { display: 'inline-block', padding: '5px 15px', background: 'rgba(240,98,146,0.15)', color: 'var(--primary-dark)', borderRadius: 30, fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 20, fontFamily: "'Outfit', sans-serif" };
const textArea = { width: '100%', minHeight: 120, padding: 15, borderRadius: 12, background: '#fff', border: '1.5px solid rgba(240,98,146,0.2)', fontSize: '0.9rem', outline: 'none', transition: 'border-color 0.3s' };
