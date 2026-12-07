// pages/PredictPage.js — Advanced Prediction Interface — Warm Pink Theme
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { studentsAPI, predictAPI } from '../services/api';
import { LoadingOverlay } from '../components/ui';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  PieChart, Pie, LineChart, Line, AreaChart, Area,
} from 'recharts';

const scoreColor = (s) => s >= 75 ? '#27AE60' : s >= 55 ? '#F2994A' : '#EB5757';
const riskLabel  = (s) => s >= 75 ? 'ON TRACK' : s >= 55 ? 'NEEDS ATTENTION' : 'AT RISK';
const fmtDate    = (d) => d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

const TT = {
  contentStyle: {
    background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(10px)',
    border: '1px solid var(--primary-light)', borderRadius: 12,
    color: 'var(--text-dark)', fontSize: 12, fontFamily: "'Outfit', sans-serif",
  }
};

export default function PredictPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState(0);
  const [history, setHistory] = useState([]);
  const [useLatestOnly, setUseLatestOnly] = useState(false);
  const [overrides, setOverrides] = useState({ midtermScore: '', assignmentAvg: '' });
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [activeHistoryId, setActiveHistoryId] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await studentsAPI.getOne(id);
        setStudent(data.data);
        const preds = data.data.predictions || [];
        setHistory(preds);
        // Auto-load latest prediction
        if (preds.length > 0) {
          const latest = preds[preds.length - 1];
          setResult(latest);
          setActiveHistoryId(latest._id);
        }
        // Pre-fill overrides from latest semester
        setOverrides(o => ({
          ...o,
          midtermScore: data.data.grades?.[data.data.grades.length - 1]?.subjects?.length
            ? Math.round(data.data.grades[data.data.grades.length - 1].subjects.reduce((a, b) => a + b.score, 0) / data.data.grades[data.data.grades.length - 1].subjects.length)
            : '',
        }));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    load();
  }, [id]);

  const runPrediction = async () => {
    setRunning(true);
    setResult(null);
    setActiveHistoryId(null);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress(p => Math.min(p + Math.random() * 18, 90));
    }, 180);

    try {
      const payload = { useLatestOnly };
      if (overrides.midtermScore !== '') payload.midtermScore = Number(overrides.midtermScore);
      if (overrides.assignmentAvg !== '') payload.assignmentAvg = Number(overrides.assignmentAvg);

      const { data } = await predictAPI.run(id, payload);
      clearInterval(interval);
      setProgress(100);
      await new Promise(r => setTimeout(r, 300));
      const pred = data.data.prediction;
      setResult(pred);
      setActiveHistoryId(pred._id);
      // Refresh full history
      const { data: hData } = await predictAPI.history(id);
      setHistory(hData.data || []);
      toast.success('Prediction complete!');
    } catch (err) {
      clearInterval(interval);
      toast.error(err.response?.data?.message || 'Prediction failed — ensure ML service is running');
    } finally {
      setRunning(false);
    }
  };

  const deletePrediction = async (predId) => {
    try {
      await predictAPI.deletePrediction(id, predId);
      const updated = history.filter(p => p._id !== predId);
      setHistory(updated);
      if (activeHistoryId === predId) {
        if (updated.length > 0) {
          setResult(updated[updated.length - 1]);
          setActiveHistoryId(updated[updated.length - 1]._id);
        } else {
          setResult(null);
          setActiveHistoryId(null);
        }
      }
      toast.success('Prediction removed');
    } catch (err) {
      toast.error('Failed to delete prediction');
    }
  };

  const clearAllHistory = async () => {
    try {
      await predictAPI.clearHistory(id);
      setHistory([]);
      setResult(null);
      setActiveHistoryId(null);
      setShowConfirmClear(false);
      toast.success('All predictions cleared');
    } catch (err) {
      toast.error('Failed to clear history');
    }
  };

  const viewHistorical = (pred) => {
    setResult(pred);
    setActiveHistoryId(pred._id);
  };

  if (loading) return <LoadingOverlay message="Loading student data" />;
  if (!student) return <div style={{ color: 'var(--text-muted)', padding: 40 }}>Student not found.</div>;

  // Build chart data for result
  const metricsRadar = result ? [
    { metric: 'Score', value: result.predictedFinalScore || 0, fullMark: 100 },
    { metric: 'Pass Prob.', value: result.passProbability || 0, fullMark: 100 },
    { metric: 'Confidence', value: result.confidence || 0, fullMark: 100 },
    { metric: 'Consistency', value: result.consistencyScore || 0, fullMark: 100 },
    { metric: 'Safety', value: 100 - (result.dropoutRisk || 0), fullMark: 100 },
  ] : [];

  const metricsBar = result ? [
    { name: 'Pass Prob.', value: result.passProbability || 0, fill: '#27AE60' },
    { name: 'Dropout Risk', value: result.dropoutRisk || 0, fill: '#EB5757' },
    { name: 'Confidence', value: result.confidence || 0, fill: 'var(--primary)' },
  ] : [];

  const scorePie = result ? [
    { name: 'Score', value: result.predictedFinalScore || 0, fill: scoreColor(result.predictedFinalScore) },
    { name: 'Remaining', value: 100 - (result.predictedFinalScore || 0), fill: 'var(--primary-light)' },
  ] : [];

  // Trend from all predictions
  const trendData = history.map((p, i) => ({
    run: `#${i + 1}`,
    score: p.predictedFinalScore,
    date: fmtDate(p.generatedAt),
  }));

  return (
    <div className="animate-fade-up" style={{ padding: 8 }}>
      {/* Back button */}
      <button onClick={() => navigate(`/students/${id}`)} style={st.back}>← Back to Profile</button>

      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h2 style={{ marginBottom: 4 }}>
            <span style={{ color: 'var(--primary)' }}>⚡</span> AI Prediction Engine
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
            Running analysis for <strong style={{ color: 'var(--primary-dark)' }}>{student.name}</strong>
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Student ID</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)', fontFamily: "'Outfit', sans-serif" }}>{student.studentId}</div>
        </div>
      </div>

      <div style={st.mainGrid}>
        {/* ═══════ LEFT: INPUT PANEL ═══════ */}
        <div>
          <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: 16 }}>
            <div style={st.sectionTitle}>📊 Input Features</div>

            <div style={st.featureGrid}>
              {[
                { label: 'Attendance', value: student.attendance + '%', icon: '📅', color: student.attendance >= 75 ? '#27AE60' : '#F2994A' },
                { label: 'Study Hours', value: student.studyHours + 'h/day', icon: '📚', color: student.studyHours >= 4 ? '#27AE60' : '#F2994A' },
                { label: 'Previous GPA', value: student.previousGPA, icon: '🎓', color: student.previousGPA >= 2.5 ? '#27AE60' : '#F2994A' },
                { label: 'CGPA', value: student.cgpa || '—', icon: '⭐', color: 'var(--primary)' },
                { label: 'Semesters', value: student.semesters?.length || 0, icon: '📖', color: 'var(--secondary, #6C5CE7)' },
                { label: 'Predictions', value: history.length, icon: '🔮', color: 'var(--primary-dark)' },
              ].map((f, i) => (
                <div key={i} style={st.featureCard}>
                  <span style={{ fontSize: 20 }}>{f.icon}</span>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{f.label}</div>
                    <div style={{ fontWeight: 800, fontSize: '1.1rem', color: f.color, fontFamily: "'Outfit', sans-serif" }}>{f.value}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Subject Marks from Semesters */}
            {(() => {
              const latestSem = student.semesters?.[student.semesters.length - 1];
              const subjects = latestSem?.subjects || [];
              const subjectMarks = subjects.filter(s => s.marks || (s.tests && s.tests.length > 0));
              if (subjectMarks.length === 0) return null;
              
              const getSubjScore = (s) => {
                if (s.marks) return s.marks;
                if (s.tests?.length > 0) return Math.round(s.tests.reduce((sum, t) => sum + (t.score / t.maxScore) * 100, 0) / s.tests.length);
                return 0;
              };
              const avgScore = Math.round(subjectMarks.reduce((sum, s) => sum + getSubjScore(s), 0) / subjectMarks.length);

              return (
                <div style={{ borderTop: '1px solid var(--primary-light)', paddingTop: 14, marginTop: 4, marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div style={{ ...st.sectionTitle, fontSize: '0.68rem', marginBottom: 0 }}>📝 Semester Subject Marks</div>
                    <div style={{
                      padding: '3px 10px', borderRadius: 8, fontSize: '0.72rem', fontWeight: 700,
                      background: avgScore >= 65 ? 'rgba(39,174,96,0.1)' : avgScore >= 50 ? 'rgba(242,153,74,0.1)' : 'rgba(235,87,87,0.1)',
                      color: avgScore >= 65 ? '#27AE60' : avgScore >= 50 ? '#F2994A' : '#EB5757',
                    }}>
                      Avg: {avgScore}%
                    </div>
                  </div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 10, lineHeight: 1.5 }}>
                    From <strong style={{ color: 'var(--primary-dark)' }}>{latestSem.semesterLabel}</strong> — these marks directly influence the AI prediction
                  </div>
                  <div style={{ display: 'grid', gap: 6 }}>
                    {subjectMarks.map((subj, i) => {
                      const score = getSubjScore(subj);
                      return (
                        <div key={i} style={{
                          display: 'flex', alignItems: 'center', gap: 10,
                          padding: '6px 10px', borderRadius: 8,
                          background: 'var(--primary-light)', border: '1px solid rgba(240,98,146,0.12)',
                        }}>
                          <div style={{ flex: 1, fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-dark)' }}>{subj.subjectName}</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{
                              width: 60, height: 5, borderRadius: 4, background: 'rgba(0,0,0,0.06)', overflow: 'hidden',
                            }}>
                              <div style={{
                                width: score + '%', height: '100%', borderRadius: 4,
                                background: score >= 65 ? '#27AE60' : score >= 50 ? '#F2994A' : '#EB5757',
                                transition: 'width 0.5s ease',
                              }} />
                            </div>
                            <span style={{
                              fontSize: '0.78rem', fontWeight: 800, fontFamily: "'Outfit', sans-serif", minWidth: 32, textAlign: 'right',
                              color: score >= 65 ? '#27AE60' : score >= 50 ? '#F2994A' : '#EB5757',
                            }}>{score}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* What-if Overrides */}
            <div style={{ borderTop: '1px solid var(--primary-light)', paddingTop: 16, marginTop: 8 }}>
              <div style={{ ...st.sectionTitle, fontSize: '0.7rem', marginBottom: 14 }}>🚀 What-if Scenarios</div>
              {[
                { key: 'midtermScore', label: '🎯 Midterm Target', color: 'var(--primary)' },
                { key: 'assignmentAvg', label: '📝 Assignment Avg', color: '#F2994A' }
              ].map(({ key, label, color }) => (
                <div key={key} style={st.overrideCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-dark)' }}>{label}</label>
                    <div style={{ fontSize: '1.3rem', fontWeight: 800, color, fontFamily: "'Outfit', sans-serif" }}>
                      {overrides[key] || '0'}<span style={{ fontSize: 11, color: 'var(--text-muted)' }}>%</span>
                    </div>
                  </div>
                  <input
                    type="range" min={0} max={100} step={1}
                    value={overrides[key] || 0}
                    onChange={e => setOverrides(o => ({ ...o, [key]: e.target.value }))}
                    style={{ width: '100%', accentColor: color, cursor: 'grab' }}
                  />
                </div>
              ))}
            </div>

            {/* Data Scope Toggle */}
            <div style={st.scopeToggle}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10, fontWeight: 700 }}>
                📂 Data Scope
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {[
                  { val: false, label: 'All Historical Data', icon: '📊' },
                  { val: true, label: 'Latest Semester Only', icon: '🆕' },
                ].map(opt => (
                  <button key={String(opt.val)} onClick={() => setUseLatestOnly(opt.val)}
                    style={{
                      flex: 1, padding: '10px 8px', borderRadius: 12, cursor: 'pointer',
                      border: useLatestOnly === opt.val ? '2px solid var(--primary)' : '2px solid var(--primary-light)',
                      background: useLatestOnly === opt.val ? 'var(--primary-light)' : 'transparent',
                      color: useLatestOnly === opt.val ? 'var(--primary-dark)' : 'var(--text-muted)',
                      fontFamily: "'Outfit', sans-serif", fontSize: '0.72rem', fontWeight: 700,
                      transition: 'all 0.3s',
                    }}
                  >
                    <span style={{ fontSize: 16, display: 'block', marginBottom: 4 }}>{opt.icon}</span>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Run Button */}
            <button onClick={runPrediction} disabled={running}
              className="btn-primary"
              style={{
                width: '100%', padding: '0.9rem', fontSize: '1rem', marginTop: 16,
                opacity: running ? 0.7 : 1, letterSpacing: '0.04em',
              }}
            >
              {running ? '⚙️ Processing...' : '⚡ Run AI Prediction'}
            </button>
          </div>
        </div>

        {/* ═══════ RIGHT: RESULT PANEL ═══════ */}
        <div>
          {/* Loading Animation */}
          {running && (
            <div className="glass-panel" style={{
              padding: '2.5rem', textAlign: 'center', minHeight: 400,
              background: 'linear-gradient(135deg, var(--primary-light), rgba(255,255,255,0.9))',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            }}>
              <div style={{ width: 110, height: 110, borderRadius: '50%', marginBottom: 28, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '4px dashed var(--primary)', animation: 'spin 4s linear infinite' }} />
                <div style={{ position: 'absolute', inset: 10, borderRadius: '50%', border: '4px solid var(--primary-dark)', opacity: 0.4, animation: 'spin 3s ease-in-out infinite reverse' }} />
                <span style={{ fontSize: 36 }}>🧠</span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--primary-dark)', letterSpacing: '0.15em', marginBottom: 20, fontWeight: 800 }}>
                {progress < 30 ? 'SCANNING DATA...' : progress < 60 ? 'PROCESSING FEATURES...' : progress < 90 ? 'NEURAL INFERENCE...' : 'MATERIALIZING...'}
              </div>
              <div style={{ width: '80%', height: 8, borderRadius: 4, background: 'var(--primary-light)', overflow: 'hidden' }}>
                <div style={{ width: progress + '%', transition: 'width 0.2s', background: 'linear-gradient(90deg, var(--primary), var(--primary-dark))', height: '100%', borderRadius: 4 }} />
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary)', marginTop: 10, fontFamily: "'Outfit', sans-serif" }}>{Math.floor(progress)}%</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 20 }}>
                {['Socio-Economic', 'Sleep Quality', 'Stress', 'Academic', 'Neural'].map((step, i) => (
                  <span key={i} style={{
                    padding: '4px 10px', borderRadius: 16, fontSize: 10, fontWeight: 700,
                    background: progress > i * 18 ? 'var(--primary-light)' : 'transparent',
                    border: `1px solid ${progress > i * 18 ? 'var(--primary)' : 'var(--primary-light)'}`,
                    color: progress > i * 18 ? 'var(--primary-dark)' : 'var(--text-muted)', transition: 'all 0.3s',
                  }}>
                    {progress > i * 18 ? '✓' : '⏳'} {step}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {!running && !result && (
            <div className="glass-panel" style={{
              minHeight: 400, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '3rem',
            }}>
              <div style={{ fontSize: 64, marginBottom: 16, opacity: 0.2 }}>🔮</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                Run a prediction to see AI-powered insights
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 8 }}>
                Configure what-if scenarios on the left panel, then click Run
              </div>
            </div>
          )}

          {/* ─── RESULT DISPLAY ─── */}
          {result && !running && (
            <div className="animate-fade-up">
              {/* Score Hero */}
              <div className="glass-panel" style={{
                padding: '2rem', marginBottom: 16,
                background: 'linear-gradient(135deg, var(--primary-light), rgba(255,255,255,0.95))',
                border: '1.5px solid rgba(240,98,146,0.2)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div style={st.sectionTitle}>🪄 AI Oracle Result</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    🕐 {fmtDate(result.generatedAt)}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24, alignItems: 'center' }}>
                  {/* Score Donut */}
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ position: 'relative', width: 160, height: 160, margin: '0 auto' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={scorePie} innerRadius={55} outerRadius={72} dataKey="value" startAngle={90} endAngle={-270} stroke="none">
                            {scorePie.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div style={{
                        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <div style={{ fontWeight: 800, fontSize: 36, color: scoreColor(result.predictedFinalScore), fontFamily: "'Outfit', sans-serif", lineHeight: 1 }}>
                          {result.predictedFinalScore}%
                        </div>
                        <div style={{
                          marginTop: 6, fontSize: 9, fontWeight: 800, letterSpacing: '0.12em',
                          padding: '3px 10px', borderRadius: 10,
                          background: scoreColor(result.predictedFinalScore) + '18', color: scoreColor(result.predictedFinalScore),
                        }}>
                          {riskLabel(result.predictedFinalScore)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Metric Cards */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    {[
                      { icon: '🎓', label: 'Pass Probability', value: result.passProbability + '%', color: '#27AE60' },
                      { icon: '⚠️', label: 'Dropout Risk', value: result.dropoutRisk + '%', color: '#EB5757' },
                      { icon: '🎯', label: 'Confidence', value: result.confidence + '%', color: 'var(--primary)' },
                      { icon: '📈', label: 'Trend', value: result.trend || 'Stable', color: '#F2994A' },
                    ].map((m, i) => (
                      <div key={i} style={st.metricCard}>
                        <span style={{ fontSize: 22 }}>{m.icon}</span>
                        <div>
                          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{m.label}</div>
                          <div style={{ fontWeight: 800, fontSize: '1.2rem', color: m.color, fontFamily: "'Outfit', sans-serif" }}>{m.value}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Charts Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                {/* Radar Chart */}
                <div className="glass-panel" style={{ padding: '1.2rem' }}>
                  <div style={{ ...st.sectionTitle, fontSize: '0.7rem' }}>🕸️ Performance Radar</div>
                  <ResponsiveContainer width="100%" height={220}>
                    <RadarChart data={metricsRadar}>
                      <PolarGrid stroke="var(--primary-light)" />
                      <PolarAngleAxis dataKey="metric" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                      <PolarRadiusAxis tick={false} domain={[0, 100]} />
                      <Radar dataKey="value" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.2} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                {/* Bar Chart */}
                <div className="glass-panel" style={{ padding: '1.2rem' }}>
                  <div style={{ ...st.sectionTitle, fontSize: '0.7rem' }}>📊 Risk Breakdown</div>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={metricsBar} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--primary-light)" horizontal={false} />
                      <XAxis type="number" domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                      <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} width={80} />
                      <RTooltip {...TT} />
                      <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={28}>
                        {metricsBar.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recommendations */}
              {result.recommendations?.length > 0 && (
                <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: 16 }}>
                  <div style={st.sectionTitle}>💡 Personalized Action Plan</div>
                  {result.recommendations.map((r, i) => (
                    <div key={i} style={{
                      ...st.recCard,
                      borderLeft: `4px solid ${r.priority === 'HIGH' ? '#EB5757' : r.priority === 'MEDIUM' ? '#F2994A' : '#27AE60'}`,
                      background: r.priority === 'HIGH' ? 'rgba(235,87,87,0.04)' : 'rgba(255,255,255,0.6)',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <span style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-dark)' }}>{r.subject}</span>
                        <span style={{
                          fontSize: 10, fontWeight: 800, padding: '3px 10px', borderRadius: 16,
                          background: r.priority === 'HIGH' ? 'rgba(235,87,87,0.1)' : r.priority === 'MEDIUM' ? 'rgba(242,153,74,0.1)' : 'rgba(39,174,96,0.1)',
                          color: r.priority === 'HIGH' ? '#EB5757' : r.priority === 'MEDIUM' ? '#F2994A' : '#27AE60',
                        }}>
                          {r.priority}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{r.tip}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ═══════ PREDICTION HISTORY SECTION ═══════ */}
      {history.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ margin: 0, color: 'var(--text-dark)' }}>📜 Prediction History</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              {showConfirmClear ? (
                <>
                  <button onClick={clearAllHistory} className="btn-primary" style={{ padding: '6px 16px', fontSize: '0.78rem', background: '#EB5757' }}>
                    Yes, Clear All
                  </button>
                  <button onClick={() => setShowConfirmClear(false)} className="btn-outline-primary" style={{ padding: '6px 16px', fontSize: '0.78rem' }}>
                    Cancel
                  </button>
                </>
              ) : (
                <button onClick={() => setShowConfirmClear(true)} className="btn-outline-primary" style={{ padding: '6px 16px', fontSize: '0.78rem' }}>
                  🗑️ Clear All History
                </button>
              )}
            </div>
          </div>

          {/* Trend Line */}
          {trendData.length > 1 && (
            <div className="glass-panel" style={{ padding: '1.2rem', marginBottom: 16 }}>
              <div style={{ ...st.sectionTitle, fontSize: '0.7rem' }}>📈 Score Trend Over Time</div>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="gradScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--primary-light)" vertical={false} />
                  <XAxis dataKey="run" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                  <RTooltip {...TT} labelFormatter={(v, payload) => payload?.[0]?.payload?.date || v} />
                  <Area type="monotone" dataKey="score" stroke="var(--primary)" fill="url(#gradScore)" strokeWidth={2} dot={{ r: 4, fill: 'var(--primary)' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* History Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
            {[...history].reverse().map((pred, i) => (
              <div key={pred._id || i} className="glass-panel" style={{
                padding: '1rem 1.2rem', cursor: 'pointer', transition: 'all 0.2s',
                border: activeHistoryId === pred._id ? '2px solid var(--primary)' : '1px solid var(--glass-border)',
                background: activeHistoryId === pred._id ? 'var(--primary-light)' : undefined,
              }}
                onClick={() => viewHistorical(pred)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1.4rem', color: scoreColor(pred.predictedFinalScore), fontFamily: "'Outfit', sans-serif" }}>
                      {pred.predictedFinalScore}%
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      🕐 {fmtDate(pred.generatedAt)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <span style={{
                      fontSize: 9, fontWeight: 800, padding: '2px 8px', borderRadius: 8,
                      background: scoreColor(pred.predictedFinalScore) + '18',
                      color: scoreColor(pred.predictedFinalScore),
                      letterSpacing: '0.06em',
                    }}>
                      {riskLabel(pred.predictedFinalScore)}
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); deletePrediction(pred._id); }}
                      style={{
                        background: 'rgba(235,87,87,0.08)', border: '1px solid rgba(235,87,87,0.2)',
                        color: '#EB5757', fontSize: '0.7rem', padding: '3px 8px', borderRadius: 6,
                        cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(235,87,87,0.2)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'rgba(235,87,87,0.08)'}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, marginTop: 10, fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  <span>Pass: <strong style={{ color: '#27AE60' }}>{pred.passProbability}%</strong></span>
                  <span>Risk: <strong style={{ color: '#EB5757' }}>{pred.dropoutRisk}%</strong></span>
                  <span>Conf: <strong style={{ color: 'var(--primary)' }}>{pred.confidence}%</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Styles ──
const st = {
  back: {
    background: 'rgba(255,255,255,0.8)', border: '1.5px solid var(--primary-light)',
    color: 'var(--text-muted)', fontSize: '0.78rem', padding: '6px 14px', borderRadius: 10,
    cursor: 'pointer', marginBottom: 20, fontWeight: 700, transition: 'all 0.2s',
  },
  mainGrid: { display: 'grid', gridTemplateColumns: '380px 1fr', gap: 20 },
  sectionTitle: {
    fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase',
    letterSpacing: '0.1em', fontWeight: 800, marginBottom: 16,
    fontFamily: "'Outfit', sans-serif",
  },
  featureGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 },
  featureCard: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '10px 12px', borderRadius: 12,
    background: 'var(--primary-light)', border: '1px solid rgba(240,98,146,0.15)',
  },
  overrideCard: {
    marginBottom: 14, background: 'var(--primary-light)',
    padding: 14, borderRadius: 14, border: '1px solid rgba(240,98,146,0.15)',
  },
  scopeToggle: {
    borderTop: '1px solid var(--primary-light)', paddingTop: 16, marginTop: 8,
  },
  metricCard: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: 'rgba(255,255,255,0.7)', borderRadius: 12, padding: '12px 14px',
    border: '1px solid var(--primary-light)',
  },
  recCard: {
    borderRadius: 10, padding: '10px 14px', marginBottom: 8,
    border: '1px solid var(--primary-light)',
  },
};
