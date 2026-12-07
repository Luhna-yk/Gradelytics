// pages/AnonymousPage.js — Try predictions and AI without creating an account
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from 'axios';

const DEFAULT_FORM = {
  attendance: 80,
  studyHours: 4,
  cgpa: 7.5,
  previousGPA: 3.2,
  missedClasses: 3,
  lateSubmissions: 2,
  sleepHours: 7,
  stressLevel: 5,
  screenTime: 3,
};

export default function AnonymousPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(DEFAULT_FORM);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chat, setChat] = useState([{ role: 'ai', text: "👋 Hi! I'm the Gradelytics AI. Run a prediction first, then ask me anything about your academic performance — study tips, risk analysis, improvement plans, and more!" }]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('predict'); // 'predict' | 'ai'
  const [subjects, setSubjects] = useState([
    { name: 'Subject 1', marks: 65 },
    { name: 'Subject 2', marks: 70 },
    { name: 'Subject 3', marks: 60 },
  ]);

  const setF = (k) => (e) => setForm(f => ({ ...f, [k]: Number(e.target.value) }));

  const scoreColor = (s) => s >= 65 ? '#27AE60' : s >= 50 ? '#F2994A' : '#EB5757';
  const riskLabel = (s) => s >= 65 ? 'Low' : s >= 50 ? 'Medium' : 'High';

  const handlePredict = async () => {
    setLoading(true);
    try {
      // Use the public prediction endpoint or fallback to local calculation
      let predictedScore;
      const subjectAvgScore = subjects.length > 0
        ? Math.round(subjects.reduce((sum, s) => sum + s.marks, 0) / subjects.length)
        : 60;
      try {
        const { data } = await axios.post('/api/predict/anonymous', {
          ...form,
          subjectAvgScore,
          subjectBreakdown: subjects.map(s => ({ subject: s.name, marks: s.marks })),
        });
        predictedScore = data.data?.predictedFinalScore ?? data.predictedFinalScore;
      } catch {
        // Local fallback formula — now includes subject marks
        predictedScore = Math.round(
          form.cgpa * 4 +
          form.attendance * 0.15 +
          form.studyHours * 1.5 -
          form.stressLevel * 1.2 -
          form.lateSubmissions * 1 +
          form.sleepHours * 1 +
          subjectAvgScore * 0.35
        );
        predictedScore = Math.max(0, Math.min(100, predictedScore));
      }
      setResult({ score: predictedScore, risk: riskLabel(predictedScore) });
      toast.success('Prediction complete!');
      setChat(c => [...c, { role: 'ai', text: `📊 Based on your data: **Predicted Score: ${predictedScore}%** — Risk Level: **${riskLabel(predictedScore)}**. ${predictedScore >= 65 ? "You're on a great track! Keep up the consistency." : predictedScore >= 50 ? "Moderate risk detected. Focus on attendance and reducing late submissions." : "High risk! Immediate action needed — increase study hours and reduce stress."}` }]);
      setActiveTab('ai');
    } catch (err) {
      toast.error('Prediction failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const sendChat = async () => {
    if (!chatInput.trim()) return;
    const msg = chatInput.trim();
    setChatInput('');
    setChat(c => [...c, { role: 'user', text: msg }]);
    setChatLoading(true);
    try {
      const contextSummary = result
        ? `Student context (anonymous): Predicted Score: ${result.score}%, Risk: ${result.risk}. Data: attendance=${form.attendance}%, studyHours=${form.studyHours}h/day, CGPA=${form.cgpa}, stressLevel=${form.stressLevel}/10, sleepHours=${form.sleepHours}h.`
        : 'No prediction run yet — answer generally about academic performance.';

      const { data } = await axios.post('/api/ai/chat', {
        message: msg,
        context: contextSummary,
        anonymous: true,
      });
      setChat(c => [...c, { role: 'ai', text: data.data?.reply || data.reply || 'I had trouble responding. Try again!' }]);
    } catch {
      setChat(c => [...c, { role: 'ai', text: `💡 Here's a tip: ${msg.toLowerCase().includes('study') ? 'Try the Pomodoro technique — 25 min focused study, 5 min break. It dramatically improves retention!' : msg.toLowerCase().includes('stress') ? 'Stress management tip: 10 minutes of deep breathing before studying can improve focus by up to 30%.' : 'Consistency beats intensity. Small daily improvements compound into massive results over a semester!'}` }]);
    } finally {
      setChatLoading(false);
    }
  };

  const sliders = [
    { key: 'attendance', label: '📅 Attendance', min: 0, max: 100, unit: '%', color: 'var(--primary)' },
    { key: 'studyHours', label: '📚 Study Hours/Day', min: 0, max: 16, unit: 'h', color: '#6A5ACD' },
    { key: 'cgpa', label: '🎓 CGPA', min: 0, max: 10, step: 0.1, unit: '/10', color: '#27AE60' },
    { key: 'sleepHours', label: '🛌 Sleep Hours', min: 0, max: 14, unit: 'h', color: '#9B51E0' },
    { key: 'stressLevel', label: '🔥 Stress Level', min: 1, max: 10, unit: '/10', color: form.stressLevel > 7 ? '#EB5757' : form.stressLevel > 4 ? '#F2994A' : '#27AE60' },
    { key: 'screenTime', label: '📱 Screen Time', min: 0, max: 16, unit: 'h', color: 'var(--secondary, #FF9800)' },
  ];

  return (
    <div style={{ position: 'relative', overflow: 'hidden', minHeight: 'calc(100vh - 140px)' }}>
      <div className="bg-shape bg-shape-1" style={{ opacity: 0.5 }}></div>
      <div className="bg-shape bg-shape-2" style={{ opacity: 0.5 }}></div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '50px 24px 80px', position: 'relative', zIndex: 1 }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', background: 'var(--primary-light)', color: 'var(--primary-dark)', borderRadius: 30, fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16, fontFamily: "'Outfit', sans-serif" }}>
            👻 Anonymous Mode
          </div>
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', fontWeight: 800, marginBottom: 12 }}>
            Try AI Predictions{' '}
            <span style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Without Sign Up
            </span>
          </h1>
          <p style={{ fontSize: '1rem', color: 'var(--text-muted)', maxWidth: 520, margin: '0 auto 20px', lineHeight: 1.7 }}>
            Enter your academic stats below, run an AI prediction, and chat with our AI advisor — completely free, no account needed. Your data is never saved.
          </p>

          {/* Privacy note */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 18px', background: 'rgba(255,255,255,0.7)', border: '1px solid var(--primary-light)', borderRadius: 12, fontSize: 13, color: 'var(--text-muted)' }}>
            🔒 <span>Your data is <strong>not saved</strong> — 100% private, session-only.</span>
            <button onClick={() => navigate('/register')} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', fontSize: 13, padding: 0, marginLeft: 4 }}>Save results? Create account →</button>
          </div>
        </div>

        {/* Tab switcher */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 32 }}>
          {['predict', 'ai'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: '0.6rem 1.8rem', borderRadius: 50, border: '2px solid var(--primary)', fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', transition: 'all 0.3s ease', background: activeTab === tab ? 'linear-gradient(135deg, var(--primary), var(--primary-dark))' : 'transparent', color: activeTab === tab ? '#fff' : 'var(--primary)' }}>
              {tab === 'predict' ? '📊 Run Prediction' : '🤖 AI Chat'}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: result ? 'repeat(auto-fit, minmax(340px, 1fr))' : '1fr', gap: 24, alignItems: 'start' }}>


          {/* ── PREDICT TAB ── */}
          {activeTab === 'predict' && (
            <div className="glass-panel" style={{ padding: '2rem', gridColumn: result ? 1 : '1 / -1', maxWidth: result ? '100%' : 680, margin: result ? 0 : '0 auto', width: '100%' }}>
              <h3 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--text-dark)' }}>📋 Your Academic Data</h3>

              {/* Numeric inputs row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 24 }}>
                {[
                  { key: 'previousGPA', label: 'Previous GPA', placeholder: 'e.g. 3.2', step: 0.01, max: 10 },
                  { key: 'missedClasses', label: 'Missed Classes', placeholder: 'e.g. 3', step: 1, max: 100 },
                  { key: 'lateSubmissions', label: 'Late Submissions', placeholder: 'e.g. 2', step: 1, max: 50 },
                ].map(f => (
                  <div key={f.key}>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>{f.label}</label>
                    <input className="form-control" type="number" min={0} max={f.max} step={f.step} value={form[f.key]} onChange={setF(f.key)} placeholder={f.placeholder} style={{ width: '100%', boxSizing: 'border-box' }} />
                  </div>
                ))}
              </div>

              {/* Sliders */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                {sliders.map(sl => (
                  <div key={sl.key} className="glass-panel" style={{ padding: '1rem', boxShadow: 'none', background: 'rgba(255,255,255,0.5)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>{sl.label}</div>
                      <div style={{ fontWeight: 800, color: sl.color, fontSize: '1rem', fontFamily: "'Outfit', sans-serif" }}>{form[sl.key]}<span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sl.unit}</span></div>
                    </div>
                    <input type="range" min={sl.min} max={sl.max} step={sl.step || 1} value={form[sl.key]} onChange={setF(sl.key)} style={{ width: '100%', accentColor: sl.color }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      <span>{sl.min}{sl.unit}</span><span>{sl.max}{sl.unit}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Subject Marks Input */}
              <div style={{ borderTop: '1px solid var(--primary-light)', paddingTop: 16, marginTop: 8, marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    📝 Semester Subject Marks
                  </div>
                  {subjects.length < 8 && (
                    <button
                      type="button"
                      onClick={() => setSubjects(s => [...s, { name: `Subject ${s.length + 1}`, marks: 60 }])}
                      style={{
                        background: 'var(--primary-light)', border: '1.5px solid var(--primary)',
                        color: 'var(--primary-dark)', fontSize: '0.72rem', padding: '4px 12px',
                        borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontFamily: "'Outfit', sans-serif",
                      }}
                    >
                      + Add Subject
                    </button>
                  )}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.5, padding: '6px 10px', background: 'rgba(240,98,146,0.06)', borderRadius: 8, border: '1px solid rgba(240,98,146,0.12)' }}>
                  ⚡ <strong>These marks heavily influence the AI prediction</strong> — enter your actual semester subject scores for accurate results.
                </div>
                <div style={{ display: 'grid', gap: 8 }}>
                  {subjects.map((subj, i) => (
                    <div key={i} style={{
                      display: 'grid', gridTemplateColumns: '1fr 80px 36px', gap: 8, alignItems: 'center',
                      padding: '8px 10px', borderRadius: 10,
                      background: 'rgba(255,255,255,0.5)', border: '1px solid rgba(240,98,146,0.12)',
                    }}>
                      <input
                        className="form-control"
                        value={subj.name}
                        onChange={e => {
                          const updated = [...subjects];
                          updated[i] = { ...updated[i], name: e.target.value };
                          setSubjects(updated);
                        }}
                        placeholder="Subject name"
                        style={{ boxSizing: 'border-box', fontSize: '0.8rem' }}
                      />
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <input
                          className="form-control"
                          type="number" min={0} max={100}
                          value={subj.marks}
                          onChange={e => {
                            const updated = [...subjects];
                            updated[i] = { ...updated[i], marks: Math.min(100, Math.max(0, Number(e.target.value))) };
                            setSubjects(updated);
                          }}
                          style={{ width: '100%', boxSizing: 'border-box', textAlign: 'center', fontSize: '0.85rem', fontWeight: 700, color: subj.marks >= 65 ? '#27AE60' : subj.marks >= 50 ? '#F2994A' : '#EB5757' }}
                        />
                      </div>
                      {subjects.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setSubjects(s => s.filter((_, idx) => idx !== i))}
                          style={{
                            background: 'rgba(235,87,87,0.08)', border: '1px solid rgba(235,87,87,0.2)',
                            color: '#EB5757', padding: '4px 0', borderRadius: 6, cursor: 'pointer',
                            fontSize: '0.75rem', fontWeight: 700, width: '100%',
                          }}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {subjects.length > 0 && (
                  <div style={{
                    display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8,
                    marginTop: 10, fontSize: '0.78rem', fontWeight: 700, fontFamily: "'Outfit', sans-serif",
                  }}>
                    <span style={{ color: 'var(--text-muted)' }}>Subject Average:</span>
                    <span style={{
                      padding: '3px 12px', borderRadius: 8,
                      background: (() => { const avg = Math.round(subjects.reduce((sum, s) => sum + s.marks, 0) / subjects.length); return avg >= 65 ? 'rgba(39,174,96,0.1)' : avg >= 50 ? 'rgba(242,153,74,0.1)' : 'rgba(235,87,87,0.1)'; })(),
                      color: (() => { const avg = Math.round(subjects.reduce((sum, s) => sum + s.marks, 0) / subjects.length); return avg >= 65 ? '#27AE60' : avg >= 50 ? '#F2994A' : '#EB5757'; })(),
                      fontSize: '0.9rem',
                    }}>
                      {Math.round(subjects.reduce((sum, s) => sum + s.marks, 0) / subjects.length)}%
                    </span>
                  </div>
                )}
              </div>

              <button className="btn-primary" style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', opacity: loading ? 0.7 : 1 }} onClick={handlePredict} disabled={loading}>
                {loading ? '⚙️ Analyzing...' : '🔮 Run AI Prediction'}
              </button>
            </div>
          )}

          {/* ── RESULT CARD ── */}
          {result && activeTab === 'predict' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginLeft: '100px', marginRight: '100px' }}>
              <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', background: 'linear-gradient(135deg, var(--primary-light), rgba(255,244,248,0.95))' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Predicted Final Score</div>
                <div style={{ fontSize: '4rem', fontWeight: 800, color: scoreColor(result.score), fontFamily: "'Outfit', sans-serif", lineHeight: 1 }}>{result.score}%</div>
                <div style={{ marginTop: 12, padding: '6px 20px', borderRadius: 30, display: 'inline-block', background: scoreColor(result.score) + '20', border: `2px solid ${scoreColor(result.score)}`, color: scoreColor(result.score), fontWeight: 700, fontFamily: "'Outfit', sans-serif", fontSize: '0.9rem' }}>
                  {result.risk} Risk
                </div>
                <p style={{ marginTop: 16, fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  {result.score >= 65 ? '🎉 You are performing well! Stay consistent and you\'ll excel.' : result.score >= 50 ? '⚠️ Moderate risk — focus on attendance and timely submissions.' : '🚨 High risk detected — please review your study strategy immediately.'}
                </p>
              </div>

              {/* Quick Stats */}
              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.95rem', marginBottom: 14, color: 'var(--text-dark)' }}>📊 Your Snapshot</div>
                {[
                  { label: 'Attendance', val: `${form.attendance}%`, good: form.attendance >= 75 },
                  { label: 'Study Hours', val: `${form.studyHours}h/day`, good: form.studyHours >= 3 },
                  { label: 'CGPA', val: `${form.cgpa}/10`, good: form.cgpa >= 6 },
                  { label: 'Stress', val: `${form.stressLevel}/10`, good: form.stressLevel <= 6 },
                ].map((s, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < 3 ? '1px solid var(--primary-light)' : 'none' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{s.label}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 700, fontFamily: "'Outfit', sans-serif", color: 'var(--text-dark)', fontSize: '0.9rem' }}>{s.val}</span>
                      <span style={{ fontSize: 16 }}>{s.good ? '✅' : '⚠️'}</span>
                    </div>
                  </div>
                ))}
              </div>

              <button className="btn-outline-primary" style={{ padding: '0.75rem', fontSize: '0.9rem' }} onClick={() => setActiveTab('ai')}>
                🤖 Ask AI for Improvement Tips →
              </button>
              <button className="btn-primary" style={{ padding: '0.75rem', fontSize: '0.9rem' }} onClick={() => navigate('/register')}>
                💾 Save Results — Create Account
              </button>
            </div>
          )}
        </div>

        {/* ── AI CHAT TAB ── */}
        {activeTab === 'ai' && (
          <div className="glass-panel" style={{ padding: '1.5rem', maxWidth: 720, margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '1.2rem', paddingBottom: '1rem', borderBottom: '1px solid var(--primary-light)' }}>
              <div className="stat-icon pink" style={{ width: 44, height: 44, fontSize: '1.4rem', borderRadius: 14, flexShrink: 0 }}>🤖</div>
              <div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1rem', color: 'var(--text-dark)' }}>Gradelytics AI Advisor</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Anonymous session · Data not saved</div>
              </div>
              {result && (
                <div style={{ marginLeft: 'auto', padding: '4px 14px', background: scoreColor(result.score) + '20', border: `1.5px solid ${scoreColor(result.score)}`, borderRadius: 20, fontSize: 12, fontWeight: 700, color: scoreColor(result.score), fontFamily: "'Outfit', sans-serif" }}>
                  Score: {result.score}%
                </div>
              )}
            </div>

            {/* Chat messages */}
            <div style={{ height: 340, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, marginBottom: '1rem', paddingRight: 4 }}>
              {chat.map((msg, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  <div style={{
                    maxWidth: '80%', padding: '0.75rem 1rem', borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                    background: msg.role === 'user' ? 'linear-gradient(135deg, var(--primary), var(--primary-dark))' : 'rgba(255,255,255,0.8)',
                    color: msg.role === 'user' ? '#fff' : 'var(--text-dark)',
                    fontSize: '0.9rem', lineHeight: 1.5,
                    border: msg.role === 'ai' ? '1px solid var(--primary-light)' : 'none',
                    boxShadow: '0 2px 8px rgba(240,98,146,0.1)',
                  }}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div style={{ display: 'flex', gap: 6, padding: '0.75rem 1rem', borderRadius: 18, background: 'rgba(255,255,255,0.8)', width: 'fit-content', border: '1px solid var(--primary-light)' }}>
                  {[0, 1, 2].map(i => <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', opacity: 0.6, animation: `bounce 1.2s ${i * 0.2}s ease-in-out infinite` }} />)}
                </div>
              )}
            </div>

            {/* Chat input */}
            <div style={{ display: 'flex', gap: 10 }}>
              <input
                className="form-control"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendChat()}
                placeholder="Ask about study tips, risk factors, improvement plans..."
                style={{ flex: 1, boxSizing: 'border-box' }}
              />
              <button className="btn-primary" onClick={sendChat} disabled={chatLoading || !chatInput.trim()} style={{ padding: '0 1.2rem', flexShrink: 0, opacity: chatLoading ? 0.7 : 1 }}>
                Send →
              </button>
            </div>

            {/* Quick prompts */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              {["How can I improve?", "What's my biggest risk?", "Give me a study plan", "Tips to reduce stress"].map((q, i) => (
                <button key={i} onClick={() => { setChatInput(q); }} style={{ padding: '5px 12px', borderRadius: 20, border: '1.5px solid var(--primary-light)', background: 'rgba(255,255,255,0.7)', color: 'var(--primary-dark)', fontSize: '0.75rem', cursor: 'pointer', fontFamily: "'Outfit', sans-serif", fontWeight: 600, transition: 'all 0.2s ease' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--primary-light)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.7)'}>
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Bottom CTA */}
        <div style={{ textAlign: 'center', marginTop: 48, padding: '2rem', background: 'rgba(255,255,255,0.6)', borderRadius: 20, border: '1px solid var(--primary-light)', backdropFilter: 'blur(8px)' }}>
          <p style={{ fontSize: '1rem', color: 'var(--text-dark)', marginBottom: 16, fontFamily: "'Outfit', sans-serif" }}>
            💾 <strong>Want to save your results and track progress over time?</strong>
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-primary" style={{ padding: '0.75rem 1.8rem' }} onClick={() => navigate('/register')}>Create Free Account</button>
            <button className="btn-outline-primary" style={{ padding: '0.75rem 1.5rem' }} onClick={() => navigate('/login')}>Sign In</button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}
