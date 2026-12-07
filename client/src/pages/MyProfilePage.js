// pages/MyProfilePage.js — Student Profile with Full Semester CRUD, Prediction History, Charts — Warm Pink Theme
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI, studentsAPI, predictAPI } from '../services/api';
import { LoadingOverlay } from '../components/ui';
import toast from 'react-hot-toast';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  PieChart, Pie, Cell, BarChart, Bar, AreaChart, Area,
} from 'recharts';

const TT = {
  contentStyle: {
    background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(10px)',
    border: '1px solid var(--primary-light)', borderRadius: 12,
    color: 'var(--text-dark)', fontSize: 12, fontFamily: "'Outfit', sans-serif",
  }
};

const scoreColor = (s) => s >= 75 ? '#27AE60' : s >= 55 ? '#F2994A' : '#EB5757';
const riskLabel = (s) => s >= 75 ? 'ON TRACK' : s >= 55 ? 'NEEDS ATTENTION' : 'AT RISK';
const fmtDate = (d) => d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

export default function MyProfilePage() {
  const { user } = useAuth();

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({});

  // Prediction
  const [useLatestOnly, setUseLatestOnly] = useState(false);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  // Semester management
  const [showAddSem, setShowAddSem] = useState(false);
  const [editingSemIndex, setEditingSemIndex] = useState(null);
  const [semEditForm, setSemEditForm] = useState(null);
  const [newSem, setNewSem] = useState({
    semesterLabel: '', cgpa: '', tgpa: '',
    subjects: [{ subjectName: '', marks: '', grade: '', tests: [{ testName: '', score: '', maxScore: '' }], assignments: [] }]
  });

  const load = async () => {
    try {
      const { data } = await authAPI.myStudentRecord();
      setRecord(data.data);
      if (data.data) {
        setEditForm({
          attendance: data.data.attendance || 0,
          studyHours: data.data.studyHours || 0,
          cgpa: data.data.cgpa || 0,
          previousGPA: data.data.previousGPA || 0,
          missedClasses: data.data.missedClasses || 0,
          lateSubmissions: data.data.lateSubmissions || 0,
          course: data.data.course || '',
          year: data.data.year || '',
          sleepHours: data.data.lifestyle?.sleepHours || 7,
          stressLevel: data.data.lifestyle?.stressLevel || 5,
          screenTime: data.data.lifestyle?.screenTime || 3,
          resourceAccess: data.data.socioeconomic?.resourceAccess || 3,
          studyEnvironment: data.data.socioeconomic?.studyEnvironment || 3,
          internetAccess: data.data.socioeconomic?.internetAccess !== false,
          hasDevices: data.data.socioeconomic?.hasDevices !== false,
        });
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  // ── Profile save ──
  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        ...editForm,
        lifestyle: { sleepHours: editForm.sleepHours, stressLevel: editForm.stressLevel, screenTime: editForm.screenTime },
        socioeconomic: { resourceAccess: editForm.resourceAccess, studyEnvironment: editForm.studyEnvironment, internetAccess: editForm.internetAccess, hasDevices: editForm.hasDevices }
      };
      await studentsAPI.update(record._id, payload);
      toast.success('Profile updated!');
      setEditing(false);
      load();
    } catch (e) { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  // ── Run Prediction ──
  const handleRunPrediction = async () => {
    if (!record) return;
    setRunning(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(p => Math.min(p + Math.random() * 18, 90));
    }, 180);
    try {
      await predictAPI.run(record._id, {
        useLatestOnly,
        midtermScore: record.cgpa ? Math.round(record.cgpa * 10) : 60,
      });
      clearInterval(interval);
      setProgress(100);
      await new Promise(r => setTimeout(r, 300));
      toast.success('AI prediction complete!');
      load();
    } catch (e) {
      clearInterval(interval);
      toast.error(e.response?.data?.message || 'Prediction failed');
    } finally {
      setRunning(false);
      setProgress(0);
    }
  };

  // ── Delete prediction ──
  const deletePrediction = async (predId) => {
    try {
      await predictAPI.deletePrediction(record._id, predId);
      toast.success('Prediction removed');
      load();
    } catch (e) { toast.error('Failed to delete'); }
  };

  const clearAllPredictions = async () => {
    try {
      await predictAPI.clearHistory(record._id);
      setShowConfirmClear(false);
      toast.success('All predictions cleared');
      load();
    } catch (e) { toast.error('Failed to clear'); }
  };

  // ── Semester CRUD ──
  const startSemEdit = (index) => {
    const sem = record.semesters[index];
    setEditingSemIndex(index);
    setSemEditForm({
      semesterLabel: sem.semesterLabel,
      cgpa: sem.cgpa || '',
      tgpa: sem.tgpa || '',
      subjects: (sem.subjects || []).map(s => ({
        subjectName: s.subjectName,
        marks: s.marks || '',
        grade: s.grade || '',
        tests: (s.tests || []).map(t => ({ testName: t.testName, score: t.score, maxScore: t.maxScore })),
        assignments: (s.assignments || []).map(a => ({ title: a.title, score: a.score, maxScore: a.maxScore })),
      })),
    });
  };

  const saveSemEdit = async () => {
    setSaving(true);
    try {
      await studentsAPI.editSemester(record._id, editingSemIndex, semEditForm);
      setEditingSemIndex(null);
      setSemEditForm(null);
      toast.success('Semester updated!');
      load();
    } catch (e) { toast.error(e.response?.data?.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  const deleteSemester = async (index) => {
    if (!window.confirm('Delete this semester? This cannot be undone.')) return;
    try {
      await studentsAPI.deleteSemester(record._id, index);
      toast.success('Semester deleted');
      load();
    } catch (e) { toast.error('Delete failed'); }
  };

  const addSemester = async () => {
    setSaving(true);
    try {
      const payload = {
        ...newSem,
        cgpa: Number(newSem.cgpa) || 0,
        tgpa: Number(newSem.tgpa) || 0,
        subjects: newSem.subjects.filter(s => s.subjectName.trim()).map(s => ({
          subjectName: s.subjectName,
          marks: Number(s.marks) || undefined,
          grade: s.grade || undefined,
          tests: s.tests.filter(t => t.testName).map(t => ({
            testName: t.testName, score: Number(t.score) || 0, maxScore: Number(t.maxScore) || 100,
          })),
          assignments: s.assignments?.filter(a => a.title).map(a => ({
            title: a.title, score: Number(a.score) || 0, maxScore: Number(a.maxScore) || 100,
          })) || [],
        })),
      };
      await studentsAPI.addSemester(record._id, payload);
      setShowAddSem(false);
      setNewSem({ semesterLabel: '', cgpa: '', tgpa: '', subjects: [{ subjectName: '', marks: '', grade: '', tests: [{ testName: '', score: '', maxScore: '' }], assignments: [] }] });
      toast.success('Semester added!');
      load();
    } catch (e) { toast.error('Failed to add semester'); }
    finally { setSaving(false); }
  };

  // ── Form helpers ──
  const mkSubHelpers = (form, setForm) => ({
    updateSub: (si, k, v) => setForm(f => { const s = [...f.subjects]; s[si] = { ...s[si], [k]: v }; return { ...f, subjects: s }; }),
    updateTest: (si, ti, k, v) => setForm(f => { const s = [...f.subjects]; const t = [...s[si].tests]; t[ti] = { ...t[ti], [k]: v }; s[si] = { ...s[si], tests: t }; return { ...f, subjects: s }; }),
    addTest: (si) => setForm(f => { const s = [...f.subjects]; s[si] = { ...s[si], tests: [...s[si].tests, { testName: '', score: '', maxScore: '' }] }; return { ...f, subjects: s }; }),
    removeTest: (si, ti) => setForm(f => { const s = [...f.subjects]; s[si] = { ...s[si], tests: s[si].tests.filter((_, i) => i !== ti) }; return { ...f, subjects: s }; }),
    addSub: () => setForm(f => ({ ...f, subjects: [...f.subjects, { subjectName: '', marks: '', grade: '', tests: [{ testName: '', score: '', maxScore: '' }], assignments: [] }] })),
    removeSub: (si) => setForm(f => ({ ...f, subjects: f.subjects.filter((_, i) => i !== si) })),
    updateAssignment: (si, ai, k, v) => setForm(f => { const s = [...f.subjects]; const a = [...(s[si].assignments || [])]; a[ai] = { ...a[ai], [k]: v }; s[si] = { ...s[si], assignments: a }; return { ...f, subjects: s }; }),
    addAssignment: (si) => setForm(f => { const s = [...f.subjects]; s[si] = { ...s[si], assignments: [...(s[si].assignments || []), { title: '', score: '', maxScore: '' }] }; return { ...f, subjects: s }; }),
    removeAssignment: (si, ai) => setForm(f => { const s = [...f.subjects]; s[si] = { ...s[si], assignments: (s[si].assignments || []).filter((_, i) => i !== ai) }; return { ...f, subjects: s }; }),
  });

  // Reusable subject form
  const renderSubjectForm = (subjects, h, showAssignments = false) => (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={st.miniLabel}>Subjects & Tests</div>
        <button type="button" onClick={h.addSub} className="btn-outline-primary" style={{ fontSize: '0.72rem', padding: '4px 10px' }}>+ Subject</button>
      </div>
      {subjects.map((subj, si) => (
        <div key={si} style={{ background: 'var(--primary-light)', borderRadius: 12, padding: '1rem', marginBottom: 10, border: '1px solid rgba(240,98,146,0.15)' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
            <input className="form-control" placeholder="Subject name" title="Name of the subject (e.g. Mathematics, Physics)" value={subj.subjectName} onChange={e => h.updateSub(si, 'subjectName', e.target.value)} style={{ flex: 1, boxSizing: 'border-box' }} />
            <input className="form-control" type="number" placeholder="Marks" title="Overall marks out of 100 (Range: 0 - 100)" value={subj.marks || ''} onChange={e => h.updateSub(si, 'marks', e.target.value)} style={{ width: 70, boxSizing: 'border-box' }} />
            <input className="form-control" placeholder="Grade" title="Letter grade (e.g. A, B+, O)" value={subj.grade || ''} onChange={e => h.updateSub(si, 'grade', e.target.value)} style={{ width: 60, boxSizing: 'border-box' }} />
            {subjects.length > 1 && <button type="button" onClick={() => h.removeSub(si)} style={st.xBtn}>✕</button>}
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6, fontWeight: 700 }}>Tests</div>
          {subj.tests.map((t, ti) => (
            <div key={ti} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 6, marginBottom: 6 }}>
              <input className="form-control" placeholder="Test name" title="Name of the test (e.g. Midterm, Quiz 1)" value={t.testName} onChange={e => h.updateTest(si, ti, 'testName', e.target.value)} style={{ boxSizing: 'border-box' }} />
              <input className="form-control" type="number" placeholder="Score" title="Your score in this test" value={t.score} onChange={e => h.updateTest(si, ti, 'score', e.target.value)} style={{ boxSizing: 'border-box' }} />
              <input className="form-control" type="number" placeholder="Max" title="Maximum possible score for this test" value={t.maxScore} onChange={e => h.updateTest(si, ti, 'maxScore', e.target.value)} style={{ boxSizing: 'border-box' }} />
              {subj.tests.length > 1 && <button type="button" onClick={() => h.removeTest(si, ti)} style={st.xBtn}>✕</button>}
            </div>
          ))}
          <button type="button" onClick={() => h.addTest(si)} style={st.addLink}>+ Add test</button>
          {showAssignments && (
            <>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6, marginTop: 10, fontWeight: 700 }}>Assignments</div>
              {(subj.assignments || []).map((a, ai) => (
                <div key={ai} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 6, marginBottom: 6 }}>
                  <input className="form-control" placeholder="Title" title="Title of the assignment" value={a.title} onChange={e => h.updateAssignment(si, ai, 'title', e.target.value)} style={{ boxSizing: 'border-box' }} />
                  <input className="form-control" type="number" placeholder="Score" title="Your score in this assignment" value={a.score} onChange={e => h.updateAssignment(si, ai, 'score', e.target.value)} style={{ boxSizing: 'border-box' }} />
                  <input className="form-control" type="number" placeholder="Max" title="Maximum possible score for this assignment" value={a.maxScore} onChange={e => h.updateAssignment(si, ai, 'maxScore', e.target.value)} style={{ boxSizing: 'border-box' }} />
                  <button type="button" onClick={() => h.removeAssignment(si, ai)} style={st.xBtn}>✕</button>
                </div>
              ))}
              <button type="button" onClick={() => h.addAssignment(si)} style={st.addLink}>+ Add assignment</button>
            </>
          )}
        </div>
      ))}
    </div>
  );

  if (loading) return <LoadingOverlay message="Loading your profile" />;

  const pred = record?.predictions?.[record.predictions.length - 1];
  const predictions = record?.predictions || [];

  const trendData = predictions.map((p, i) => ({
    run: `#${i + 1}`,
    score: p.predictedFinalScore,
    date: fmtDate(p.generatedAt),
  }));

  const metricsRadar = pred ? [
    { metric: 'Score', value: pred.predictedFinalScore || 0, fullMark: 100 },
    { metric: 'Pass', value: pred.passProbability || 0, fullMark: 100 },
    { metric: 'Confidence', value: pred.confidence || 0, fullMark: 100 },
    { metric: 'Consistency', value: pred.consistencyScore || 0, fullMark: 100 },
    { metric: 'Safety', value: 100 - (pred.dropoutRisk || 0), fullMark: 100 },
  ] : [];

  const metricsBar = pred ? [
    { name: 'Pass Prob.', value: pred.passProbability || 0, fill: '#27AE60' },
    { name: 'Dropout Risk', value: pred.dropoutRisk || 0, fill: '#EB5757' },
    { name: 'Confidence', value: pred.confidence || 0, fill: 'var(--primary)' },
  ] : [];

  const scorePie = pred ? [
    { name: 'Score', value: pred.predictedFinalScore || 0, fill: scoreColor(pred.predictedFinalScore) },
    { name: 'Remaining', value: 100 - (pred.predictedFinalScore || 0), fill: 'var(--primary-light)' },
  ] : [];

  const newSemHelpers = mkSubHelpers(newSem, setNewSem);
  const editSemHelpers = semEditForm ? mkSubHelpers(semEditForm, setSemEditForm) : null;

  return (
    <div className="animate-fade-up" style={{ padding: 8 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h2 style={{ marginBottom: 4 }}>
            <span style={{ color: 'var(--primary)' }}>◎</span> My Academic Profile
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>Track your progress, manage data & run AI predictions</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {record && (
            <button onClick={() => setEditing(e => !e)} className="btn-outline-primary" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
              {editing ? 'Cancel' : '✏️ Edit Profile'}
            </button>
          )}
        </div>
      </div>

      {!record && (
        <div className="glass-panel" style={{ textAlign: 'center', padding: 48 }}>
          <div style={{ fontSize: 40, marginBottom: 16, opacity: 0.3 }}>◎</div>
          <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-dark)', marginBottom: 8 }}>No academic profile yet</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Contact your teacher to link your account, or re-register with academic data.</div>
        </div>
      )}

      {record && (
        <>
          {/* Identity Card */}
          <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Student ID</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', fontFamily: "'Outfit', sans-serif" }}>{record.studentId}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{record.level} · {record.degreeType}</div>
                <div style={{ fontWeight: 600, color: 'var(--text-dark)', fontFamily: "'Outfit', sans-serif" }}>{record.course || '—'} · {record.year || '—'}</div>
              </div>
            </div>
          </div>

          {/* Edit Profile Form */}
          {editing && (
            <div className="glass-panel animate-fade-up" style={{ padding: '1.5rem', marginBottom: 20, border: '2px solid var(--primary)' }}>
              <div style={st.miniLabel}>📊 Update Profile Data</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
                {[
                  { label: 'Course', key: 'course', type: 'text' },
                  { label: 'Year', key: 'year', type: 'text' },
                  { label: 'CGPA (10)', key: 'cgpa', type: 'number' },
                  { label: 'Attendance %', key: 'attendance', type: 'number' },
                  { label: 'Study Hrs/Day', key: 'studyHours', type: 'number' },
                  { label: 'Missed Classes', key: 'missedClasses', type: 'number' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="form-label">{f.label}</label>
                    <input className="form-control" type={f.type} value={editForm[f.key]} onChange={e => setEditForm(ef => ({ ...ef, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }} />
                  </div>
                ))}
              </div>

              {/* Lifestyle Sliders */}
              <div style={{ borderTop: '1px solid var(--primary-light)', paddingTop: 16, marginBottom: 16 }}>
                <div style={st.miniLabel}>🧬 Lifestyle Telemetry</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                  {[
                    { label: '🛌 Sleep', key: 'sleepHours', min: 0, max: 14, step: 0.5, unit: 'h', color: '#6C5CE7' },
                    { label: '🔥 Stress', key: 'stressLevel', min: 1, max: 10, step: 1, unit: '/10', color: editForm.stressLevel > 7 ? '#EB5757' : editForm.stressLevel > 4 ? '#F2994A' : '#27AE60' },
                    { label: '📱 Screen', key: 'screenTime', min: 0, max: 16, step: 0.5, unit: 'h', color: 'var(--primary)' },
                  ].map(s => (
                    <div key={s.key} className="glass-panel" style={{ padding: '1rem', boxShadow: 'none' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>{s.label}</div>
                        <div style={{ fontWeight: 800, color: s.color, fontSize: '1.1rem' }}>{editForm[s.key]}<span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.unit}</span></div>
                      </div>
                      <input type="range" min={s.min} max={s.max} step={s.step} value={editForm[s.key]} onChange={e => setEditForm(f => ({ ...f, [s.key]: Number(e.target.value) }))} style={{ width: '100%', accentColor: s.color }} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Socio-economic */}
              <div style={{ borderTop: '1px solid var(--primary-light)', paddingTop: 16, marginBottom: 16 }}>
                <div style={st.miniLabel}>📚 Socio-economic Access</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 10 }}>
                  <div>
                    <label className="form-label">Resources (1-5)</label>
                    <select className="form-control" value={editForm.resourceAccess} onChange={e => setEditForm(f => ({ ...f, resourceAccess: Number(e.target.value) }))} style={{ width: '100%', boxSizing: 'border-box' }}>
                      {[1,2,3,4,5].map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Study Env (1-5)</label>
                    <select className="form-control" value={editForm.studyEnvironment} onChange={e => setEditForm(f => ({ ...f, studyEnvironment: Number(e.target.value) }))} style={{ width: '100%', boxSizing: 'border-box' }}>
                      {[1,2,3,4,5].map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', cursor: 'pointer' }}>
                    <input type="checkbox" checked={editForm.internetAccess} onChange={e => setEditForm(f => ({ ...f, internetAccess: e.target.checked }))} style={{ accentColor: 'var(--primary)' }} /> Internet
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', cursor: 'pointer' }}>
                    <input type="checkbox" checked={editForm.hasDevices} onChange={e => setEditForm(f => ({ ...f, hasDevices: e.target.checked }))} style={{ accentColor: 'var(--primary)' }} /> Computer
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn-outline-primary" onClick={() => setEditing(false)} style={{ flex: 1, padding: '8px' }}>Cancel</button>
                <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ flex: 2, padding: '8px', opacity: saving ? 0.7 : 1 }}>
                  {saving ? 'Saving...' : '💾 Save Profile'}
                </button>
              </div>
            </div>
          )}

          {/* KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Attendance', value: `${record.attendance}%`, icon: '📅', color: record.attendance >= 75 ? '#27AE60' : '#F2994A' },
              { label: 'Study Hrs', value: `${record.studyHours}h`, icon: '📚', color: 'var(--primary)' },
              { label: 'CGPA', value: record.cgpa || '—', icon: '⭐', color: '#F2994A' },
              { label: 'Predictions', value: predictions.length, icon: '🔮', color: 'var(--primary-dark)' },
            ].map((k, i) => (
              <div key={i} className="glass-panel stat-card">
                <div className="stat-icon pink" style={{ fontSize: 18 }}>{k.icon}</div>
                <div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: k.color, fontFamily: "'Outfit', sans-serif" }}>{k.value}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{k.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* ═══ PREDICTION SECTION ═══ */}
          <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={st.miniLabel}>⚡ AI Prediction Engine</div>
              <div style={{ display: 'flex', gap: 8 }}>
                {[
                  { val: false, label: '📊 All Data', },
                  { val: true, label: '🆕 Latest Only', },
                ].map(opt => (
                  <button key={String(opt.val)} onClick={() => setUseLatestOnly(opt.val)}
                    style={{
                      padding: '5px 12px', borderRadius: 10, cursor: 'pointer', fontSize: '0.7rem', fontWeight: 700,
                      border: useLatestOnly === opt.val ? '2px solid var(--primary)' : '2px solid var(--primary-light)',
                      background: useLatestOnly === opt.val ? 'var(--primary-light)' : 'transparent',
                      color: useLatestOnly === opt.val ? 'var(--primary-dark)' : 'var(--text-muted)',
                      fontFamily: "'Outfit', sans-serif", transition: 'all 0.3s',
                    }}
                  >{opt.label}</button>
                ))}
              </div>
            </div>

            {running ? (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <div style={{ width: 80, height: 80, borderRadius: '50%', margin: '0 auto 16px', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '3px dashed var(--primary)', animation: 'spin 3s linear infinite' }} />
                  <span style={{ fontSize: 28 }}>🧠</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--primary-dark)', letterSpacing: '0.12em', fontWeight: 800, marginBottom: 12 }}>
                  {progress < 30 ? 'SCANNING...' : progress < 60 ? 'PROCESSING...' : progress < 90 ? 'NEURAL INFERENCE...' : 'FINALIZING...'}
                </div>
                <div style={{ width: '60%', height: 6, borderRadius: 3, background: 'var(--primary-light)', overflow: 'hidden', margin: '0 auto' }}>
                  <div style={{ width: progress + '%', transition: 'width 0.2s', background: 'linear-gradient(90deg, var(--primary), var(--primary-dark))', height: '100%', borderRadius: 3 }} />
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--primary)', marginTop: 8 }}>{Math.floor(progress)}%</div>
              </div>
            ) : (
              <button onClick={handleRunPrediction} disabled={running} className="btn-primary"
                style={{ width: '100%', padding: '0.8rem', fontSize: '0.95rem' }}>
                ⚡ Run AI Prediction
              </button>
            )}
          </div>

          {/* ═══ LATEST PREDICTION RESULT ═══ */}
          {pred && !running && (
            <div className="glass-panel animate-fade-up" style={{ padding: '1.5rem', marginBottom: 20, background: 'linear-gradient(135deg, var(--primary-light), rgba(255,255,255,0.95))' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={st.miniLabel}>🪄 Latest AI Result</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>🕐 {fmtDate(pred.generatedAt)}</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24, alignItems: 'center', marginBottom: 20 }}>
                {/* Score Donut */}
                <div style={{ textAlign: 'center' }}>
                  <div style={{ position: 'relative', width: 140, height: 140, margin: '0 auto' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={scorePie} innerRadius={48} outerRadius={62} dataKey="value" startAngle={90} endAngle={-270} stroke="none">
                          {scorePie.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ fontWeight: 800, fontSize: 30, color: scoreColor(pred.predictedFinalScore), fontFamily: "'Outfit', sans-serif", lineHeight: 1 }}>{pred.predictedFinalScore}%</div>
                      <div style={{ marginTop: 4, fontSize: 8, fontWeight: 800, letterSpacing: '0.1em', padding: '2px 8px', borderRadius: 8, background: scoreColor(pred.predictedFinalScore) + '18', color: scoreColor(pred.predictedFinalScore) }}>
                        {riskLabel(pred.predictedFinalScore)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Metric Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[
                    { icon: '🎓', label: 'Pass Probability', value: pred.passProbability + '%', color: '#27AE60' },
                    { icon: '⚠️', label: 'Dropout Risk', value: pred.dropoutRisk + '%', color: '#EB5757' },
                    { icon: '🎯', label: 'Confidence', value: pred.confidence + '%', color: 'var(--primary)' },
                    { icon: '📈', label: 'Trend', value: pred.trend || 'Stable', color: '#F2994A' },
                  ].map((m, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.7)', borderRadius: 12, padding: '10px 12px', border: '1px solid var(--primary-light)' }}>
                      <span style={{ fontSize: 20 }}>{m.icon}</span>
                      <div>
                        <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{m.label}</div>
                        <div style={{ fontWeight: 800, fontSize: '1.1rem', color: m.color, fontFamily: "'Outfit', sans-serif" }}>{m.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Charts Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div style={{ background: 'rgba(255,255,255,0.6)', borderRadius: 12, padding: '1rem', border: '1px solid var(--primary-light)' }}>
                  <div style={{ ...st.miniLabel, fontSize: '0.65rem' }}>🕸️ Radar</div>
                  <ResponsiveContainer width="100%" height={180}>
                    <RadarChart data={metricsRadar}>
                      <PolarGrid stroke="var(--primary-light)" />
                      <PolarAngleAxis dataKey="metric" tick={{ fill: 'var(--text-muted)', fontSize: 9 }} />
                      <PolarRadiusAxis tick={false} domain={[0, 100]} />
                      <Radar dataKey="value" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.2} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.6)', borderRadius: 12, padding: '1rem', border: '1px solid var(--primary-light)' }}>
                  <div style={{ ...st.miniLabel, fontSize: '0.65rem' }}>📊 Breakdown</div>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={metricsBar} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--primary-light)" horizontal={false} />
                      <XAxis type="number" domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                      <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} width={80} />
                      <Tooltip {...TT} />
                      <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={24}>
                        {metricsBar.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recommendations */}
              {pred.recommendations?.length > 0 && (
                <div>
                  <div style={st.miniLabel}>💡 Personalized Action Plan</div>
                  {pred.recommendations.map((r, i) => (
                    <div key={i} style={{
                      borderRadius: 10, padding: '10px 14px', marginBottom: 8,
                      border: '1px solid var(--primary-light)',
                      borderLeft: `4px solid ${r.priority === 'HIGH' ? '#EB5757' : r.priority === 'MEDIUM' ? '#F2994A' : '#27AE60'}`,
                      background: r.priority === 'HIGH' ? 'rgba(235,87,87,0.04)' : 'rgba(255,255,255,0.6)',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <span style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-dark)' }}>{r.subject}</span>
                        <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 12, background: r.priority === 'HIGH' ? 'rgba(235,87,87,0.1)' : r.priority === 'MEDIUM' ? 'rgba(242,153,74,0.1)' : 'rgba(39,174,96,0.1)', color: r.priority === 'HIGH' ? '#EB5757' : r.priority === 'MEDIUM' ? '#F2994A' : '#27AE60' }}>{r.priority}</span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{r.tip}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!pred && !running && (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '2.5rem', marginBottom: 20 }}>
              <div style={{ fontSize: 48, opacity: 0.2, marginBottom: 12 }}>🔮</div>
              <div style={{ fontWeight: 700, color: 'var(--text-dark)', marginBottom: 6 }}>No predictions yet</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Click "Run AI Prediction" to get your personalised academic forecast.</div>
            </div>
          )}

          {/* ═══ PREDICTION HISTORY ═══ */}
          {predictions.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ margin: 0, color: 'var(--text-dark)' }}>📜 Prediction History</h3>
                {showConfirmClear ? (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={clearAllPredictions} className="btn-primary" style={{ padding: '5px 14px', fontSize: '0.75rem', background: '#EB5757' }}>Yes, Clear All</button>
                    <button onClick={() => setShowConfirmClear(false)} className="btn-outline-primary" style={{ padding: '5px 14px', fontSize: '0.75rem' }}>Cancel</button>
                  </div>
                ) : (
                  <button onClick={() => setShowConfirmClear(true)} className="btn-outline-primary" style={{ padding: '5px 14px', fontSize: '0.75rem' }}>🗑️ Clear All</button>
                )}
              </div>

              {trendData.length > 1 && (
                <div className="glass-panel" style={{ padding: '1rem', marginBottom: 12 }}>
                  <div style={{ ...st.miniLabel, fontSize: '0.65rem' }}>📈 Score Trend</div>
                  <ResponsiveContainer width="100%" height={140}>
                    <AreaChart data={trendData}>
                      <defs>
                        <linearGradient id="gradS" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--primary-light)" vertical={false} />
                      <XAxis dataKey="run" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                      <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                      <Tooltip {...TT} labelFormatter={(v, p) => p?.[0]?.payload?.date || v} />
                      <Area type="monotone" dataKey="score" stroke="var(--primary)" fill="url(#gradS)" strokeWidth={2} dot={{ r: 3, fill: 'var(--primary)' }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
                {[...predictions].reverse().map((p, i) => (
                  <div key={p._id || i} className="glass-panel" style={{ padding: '0.8rem 1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '1.3rem', color: scoreColor(p.predictedFinalScore), fontFamily: "'Outfit', sans-serif" }}>{p.predictedFinalScore}%</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 2 }}>🕐 {fmtDate(p.generatedAt)}</div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                        <span style={{ fontSize: 8, fontWeight: 800, padding: '2px 6px', borderRadius: 6, background: scoreColor(p.predictedFinalScore) + '18', color: scoreColor(p.predictedFinalScore) }}>
                          {riskLabel(p.predictedFinalScore)}
                        </span>
                        <button onClick={() => deletePrediction(p._id)}
                          style={{ background: 'rgba(235,87,87,0.08)', border: '1px solid rgba(235,87,87,0.2)', color: '#EB5757', fontSize: '0.68rem', padding: '2px 6px', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}
                        >🗑️</button>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 10, marginTop: 8, fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                      <span>Pass: <strong style={{ color: '#27AE60' }}>{p.passProbability}%</strong></span>
                      <span>Risk: <strong style={{ color: '#EB5757' }}>{p.dropoutRisk}%</strong></span>
                      <span>Conf: <strong style={{ color: 'var(--primary)' }}>{p.confidence}%</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ═══ SEMESTERS ═══ */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, color: 'var(--text-dark)' }}>📖 Semester Records</h3>
              <button className="btn-primary" onClick={() => setShowAddSem(true)} style={{ padding: '6px 16px', fontSize: '0.8rem' }}>➕ Add Latest Data</button>
            </div>

            {/* Add New Semester */}
            {showAddSem && (
              <div className="glass-panel animate-fade-up" style={{ padding: '1.5rem', marginBottom: 16, border: '2px solid var(--primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div style={st.miniLabel}>➕ Add New Semester</div>
                  <button onClick={() => setShowAddSem(false)} style={st.xBtn}>✕</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
                  <div>
                    <label className="form-label" title="Name of the term (e.g. Year 2 - Sem 1)">Semester Label <span style={{fontSize:10,opacity:0.5}}>ℹ️</span></label>
                    <input className="form-control" title="Name of the term (e.g. Year 2 - Sem 1)" value={newSem.semesterLabel} onChange={e => setNewSem(f => ({ ...f, semesterLabel: e.target.value }))} placeholder="e.g. Year 2 – Sem 1" style={{ width: '100%', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label className="form-label" title="Cumulative Grade Point Average (Range: 0.0 - 10.0)">CGPA <span style={{fontSize:10,opacity:0.5}}>ℹ️</span></label>
                    <input className="form-control" type="number" step="0.01" title="Cumulative Grade Point Average (Range: 0.0 - 10.0)" value={newSem.cgpa} onChange={e => setNewSem(f => ({ ...f, cgpa: e.target.value }))} placeholder="8.5" style={{ width: '100%', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label className="form-label" title="Term/Semester Grade Point Average (Range: 0.0 - 10.0)">TGPA <span style={{fontSize:10,opacity:0.5}}>ℹ️</span></label>
                    <input className="form-control" type="number" step="0.01" title="Term/Semester Grade Point Average (Range: 0.0 - 10.0)" value={newSem.tgpa} onChange={e => setNewSem(f => ({ ...f, tgpa: e.target.value }))} placeholder="8.0" style={{ width: '100%', boxSizing: 'border-box' }} />
                  </div>
                </div>
                {renderSubjectForm(newSem.subjects, newSemHelpers)}
                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button className="btn-outline-primary" onClick={() => setShowAddSem(false)} style={{ flex: 1, padding: '8px' }}>Cancel</button>
                  <button className="btn-primary" onClick={addSemester} disabled={saving || !newSem.semesterLabel.trim()} style={{ flex: 2, padding: '8px', opacity: saving ? 0.7 : 1 }}>
                    {saving ? 'Saving...' : 'Save Semester →'}
                  </button>
                </div>
              </div>
            )}

            {/* Semester List */}
            {(!record.semesters || record.semesters.length === 0) && !showAddSem && (
              <div className="glass-panel" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: 40, opacity: 0.2, marginBottom: 10 }}>📖</div>
                <div style={{ fontSize: '0.85rem' }}>No semesters recorded yet. Click "Add Latest Data" to start.</div>
              </div>
            )}

            {(record.semesters || []).map((sem, idx) => (
              <div key={idx} className="glass-panel" style={{ padding: '1.2rem', marginBottom: 12 }}>
                {editingSemIndex === idx && semEditForm ? (
                  <div className="animate-fade-up">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                      <div style={st.miniLabel}>✏️ Editing: {sem.semesterLabel}</div>
                      <button onClick={() => { setEditingSemIndex(null); setSemEditForm(null); }} style={st.xBtn}>✕</button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
                      <div>
                        <label className="form-label" title="Name of the term (e.g. Year 2 - Sem 1)">Label <span style={{fontSize:10,opacity:0.5}}>ℹ️</span></label>
                        <input className="form-control" title="Name of the term (e.g. Year 2 - Sem 1)" value={semEditForm.semesterLabel} onChange={e => setSemEditForm(f => ({ ...f, semesterLabel: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }} />
                      </div>
                      <div>
                        <label className="form-label" title="Cumulative Grade Point Average (Range: 0.0 - 10.0)">CGPA <span style={{fontSize:10,opacity:0.5}}>ℹ️</span></label>
                        <input className="form-control" type="number" step="0.01" title="Cumulative Grade Point Average (Range: 0.0 - 10.0)" value={semEditForm.cgpa} onChange={e => setSemEditForm(f => ({ ...f, cgpa: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }} />
                      </div>
                      <div>
                        <label className="form-label" title="Term/Semester Grade Point Average (Range: 0.0 - 10.0)">TGPA <span style={{fontSize:10,opacity:0.5}}>ℹ️</span></label>
                        <input className="form-control" type="number" step="0.01" title="Term/Semester Grade Point Average (Range: 0.0 - 10.0)" value={semEditForm.tgpa} onChange={e => setSemEditForm(f => ({ ...f, tgpa: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }} />
                      </div>
                    </div>
                    {renderSubjectForm(semEditForm.subjects, editSemHelpers, true)}
                    <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                      <button className="btn-outline-primary" onClick={() => { setEditingSemIndex(null); setSemEditForm(null); }} style={{ flex: 1, padding: '8px' }}>Cancel</button>
                      <button className="btn-primary" onClick={saveSemEdit} disabled={saving} style={{ flex: 2, padding: '8px', opacity: saving ? 0.7 : 1 }}>
                        {saving ? 'Saving...' : '💾 Save Changes'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-dark)', fontFamily: "'Outfit', sans-serif" }}>📖 {sem.semesterLabel}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>📅 Added: {fmtDate(sem.recordedAt)}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {sem.cgpa > 0 && <span style={{ padding: '4px 10px', borderRadius: 8, fontSize: '0.72rem', fontWeight: 700, background: 'var(--primary-light)', color: 'var(--primary-dark)' }}>CGPA: {sem.cgpa}</span>}
                        {sem.tgpa > 0 && <span style={{ padding: '4px 10px', borderRadius: 8, fontSize: '0.72rem', fontWeight: 700, background: 'rgba(39,174,96,0.1)', color: '#27AE60' }}>TGPA: {sem.tgpa}</span>}
                      </div>
                    </div>
                    {sem.subjects?.length > 0 && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8, marginTop: 12 }}>
                        {sem.subjects.map((subj, si) => (
                          <div key={si} style={{ background: 'var(--primary-light)', borderRadius: 10, padding: '8px 12px', border: '1px solid rgba(240,98,146,0.15)' }}>
                            <div style={{ fontWeight: 600, fontSize: '0.8rem', color: 'var(--text-dark)', fontFamily: "'Outfit', sans-serif" }}>{subj.subjectName}</div>
                            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 2 }}>
                              {subj.tests?.length || 0} tests{subj.marks ? ` · ${subj.marks}/100` : ''}{subj.grade ? ` · ${subj.grade}` : ''}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                      <button onClick={() => startSemEdit(idx)} className="btn-outline-primary" style={{ padding: '5px 14px', fontSize: '0.75rem' }}>✏️ Edit</button>
                      <button onClick={() => deleteSemester(idx)} style={{ background: 'rgba(235,87,87,0.08)', border: '1px solid rgba(235,87,87,0.2)', color: '#EB5757', fontSize: '0.75rem', padding: '5px 14px', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>🗑️ Delete</button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          {/* Teacher Feedback */}
          {record.feedback?.length > 0 && (
            <div className="glass-panel" style={{ padding: '1.5rem', marginTop: 20 }}>
              <div style={st.miniLabel}>💬 Teacher Feedback</div>
              {[...record.feedback].reverse().map((fb, i) => (
                <div key={i} style={{ background: 'var(--primary-light)', borderRadius: 10, padding: '12px 16px', marginBottom: 8, border: fb.isRead ? '1px solid rgba(240,98,146,0.15)' : '1px solid rgba(39,174,96,0.3)', position: 'relative' }}>
                  {!fb.isRead && <span style={{ position: 'absolute', top: 8, right: 10, fontSize: 9, background: 'rgba(39,174,96,0.1)', color: '#27AE60', padding: '2px 6px', borderRadius: 4, fontWeight: 800, letterSpacing: '0.06em' }}>NEW</span>}
                  <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-dark)', marginBottom: 2 }}>{fb.teacherName}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{fb.message}</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 6 }}>{fmtDate(fb.sentAt)}</div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

const st = {
  miniLabel: {
    fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase',
    letterSpacing: '0.08em', fontWeight: 800, marginBottom: 10, fontFamily: "'Outfit', sans-serif",
  },
  xBtn: {
    background: 'rgba(235,87,87,0.08)', border: '1px solid rgba(235,87,87,0.2)', color: '#EB5757',
    padding: '4px 8px', borderRadius: 6, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700,
  },
  addLink: {
    background: 'none', border: '1.5px dashed var(--primary-light)', color: 'var(--text-muted)',
    fontSize: '0.72rem', padding: '4px 10px', borderRadius: 8, cursor: 'pointer', marginTop: 4,
  },
};