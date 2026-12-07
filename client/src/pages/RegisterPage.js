// pages/RegisterPage.js — Multi-step Registration (role-aware) — Warm Pink Theme
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ROLES = [
  { value: 'student', label: 'Student', icon: '◎', desc: 'Track your own academic progress and AI predictions' },
  { value: 'teacher', label: 'Teacher', icon: '◈', desc: 'Manage students, run predictions & send feedback' },
];

const LEVELS = [
  { value: 'School', label: 'School' },
  { value: 'University', label: 'University / College' },
  { value: 'Vocational', label: 'Vocational / Technical' },
  { value: 'Other', label: 'Other' },
];

const DEGREE_TYPES = [
  { value: 'N/A', label: 'N/A (School)' },
  { value: 'Graduation', label: 'Graduation (UG)' },
  { value: 'Postgraduation', label: 'Postgraduation (PG)' },
  { value: 'PhD', label: 'PhD / Doctorate' },
  { value: 'Diploma', label: 'Diploma' },
  { value: 'Certificate', label: 'Certificate' },
  { value: 'Other', label: 'Other' },
];

const emptySubject = () => ({ subjectName: '', tests: [{ testName: '', score: '', maxScore: '' }], assignments: [] });

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('student');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [academic, setAcad] = useState({
    level: 'University', degreeType: 'Graduation', year: '', course: '',
    attendance: 85, missedClasses: 0, lateSubmissions: 0, studyHours: 4, cgpa: 0, previousGPA: 0,
    consistencyScore: 70, sleepHours: 7, stressLevel: 5, screenTime: 3,
    resourceAccess: 3, studyEnvironment: 3, internetAccess: true, hasDevices: true,
    subjects: [emptySubject()],
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const setA = (k) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setAcad(a => ({ ...a, [k]: val }));
  };

  const selectedRole = ROLES.find(r => r.value === role);

  const addSubject = () => setAcad(a => ({ ...a, subjects: [...a.subjects, emptySubject()] }));
  const removeSubject = (i) => setAcad(a => ({ ...a, subjects: a.subjects.filter((_, idx) => idx !== i) }));
  const updateSubject = (i, k, v) => setAcad(a => {
    const s = [...a.subjects]; s[i] = { ...s[i], [k]: v }; return { ...a, subjects: s };
  });
  const addTest = (si) => setAcad(a => {
    const s = [...a.subjects]; s[si].tests = [...s[si].tests, { testName: '', score: '', maxScore: '' }]; return { ...a, subjects: s };
  });
  const updateTest = (si, ti, k, v) => setAcad(a => {
    const s = [...a.subjects]; s[si].tests[ti] = { ...s[si].tests[ti], [k]: v }; return { ...a, subjects: s };
  });
  const removeTest = (si, ti) => setAcad(a => {
    const s = [...a.subjects]; s[si].tests = s[si].tests.filter((_, i) => i !== ti); return { ...a, subjects: s };
  });

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let payload = { ...form, role };
      if (role === 'student') {
        const semester = {
          semesterLabel: `${academic.year || 'Year 1'} – Semester 1`,
          cgpa: Number(academic.cgpa) || 0,
          tgpa: Number(academic.cgpa) || 0,
          subjects: academic.subjects.filter(s => s.subjectName.trim()).map(s => ({
            subjectName: s.subjectName,
            tests: s.tests.filter(t => t.testName).map(t => ({
              testName: t.testName, score: Number(t.score) || 0, maxScore: Number(t.maxScore) || 100,
            })),
            assignments: s.assignments,
          })),
        };
        payload.academicData = {
          level: academic.level, degreeType: academic.degreeType, year: academic.year, course: academic.course,
          attendance: Number(academic.attendance) || 0, missedClasses: Number(academic.missedClasses) || 0,
          lateSubmissions: Number(academic.lateSubmissions) || 0, studyHours: Number(academic.studyHours) || 0,
          cgpa: Number(academic.cgpa) || 0, previousGPA: Number(academic.previousGPA) || 0,
          consistencyScore: Number(academic.consistencyScore) || 70,
          lifestyle: { sleepHours: Number(academic.sleepHours) || 7, stressLevel: Number(academic.stressLevel) || 5, screenTime: Number(academic.screenTime) || 3 },
          socioeconomic: { resourceAccess: Number(academic.resourceAccess) || 3, studyEnvironment: Number(academic.studyEnvironment) || 3, internetAccess: academic.internetAccess, hasDevices: academic.hasDevices },
          semesters: [semester],
        };
      }
      await register(payload);
      toast.success('Account created! Welcome to Gradelytics.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const totalSteps = role === 'student' ? 3 : 2;

  return (
    <div style={{ padding: '40px 16px 60px', position: 'relative' }}>
      <div className="bg-shape bg-shape-1" style={{ opacity: 0.3 }}></div>
      <div className="bg-shape bg-shape-2" style={{ opacity: 0.3 }}></div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div className="glass-panel animate-fade-up" style={{ width: '100%', maxWidth: step === 3 ? 760 : 480, padding: '2.5rem', position: 'relative', zIndex: 10 }}>

        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1.5rem' }}>
          <span style={{ fontSize: 26, color: 'var(--primary)' }}>⬡</span>
          <span className="navbar-brand" style={{ fontSize: '1.4rem' }}>gradelytics</span>
        </div>

        {/* Step Progress Bar */}
        <div style={{ display: 'flex', gap: 6, marginBottom: '1.5rem' }}>
          {Array.from({ length: totalSteps }, (_, i) => i + 1).map(n => (
            <div key={n} style={{
              height: 4, flex: 1, borderRadius: 4,
              background: step >= n ? 'var(--primary)' : 'var(--primary-light, #FCE4EC)',
              transition: 'background 0.3s'
            }} />
          ))}
        </div>

        {/* ── STEP 1: Role Selection ── */}
        {step === 1 && (
          <>
            <h2 style={{ marginBottom: '0.3rem' }}>Create account</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Choose your role to get started</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: '1.5rem' }}>
              {ROLES.map(r => (
                <button key={r.value} type="button" onClick={() => setRole(r.value)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 16, padding: '1rem 1.2rem',
                    borderRadius: 16, cursor: 'pointer', textAlign: 'left', transition: 'all 0.3s ease',
                    border: role === r.value ? '2px solid var(--primary)' : '2px solid transparent',
                    background: role === r.value ? 'var(--primary-light)' : 'rgba(255,255,255,0.5)',
                    boxShadow: role === r.value ? 'var(--glass-shadow-hover)' : 'none',
                    transform: role === r.value ? 'translateY(-2px)' : 'none',
                  }}
                >
                  <span style={{ fontSize: 24, color: 'var(--primary)' }}>{r.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1rem', color: role === r.value ? 'var(--primary-dark)' : 'var(--text-dark)' }}>{r.label}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>{r.desc}</div>
                  </div>
                  {role === r.value && <span style={{ color: 'var(--primary)', fontSize: 18, fontWeight: 700 }}>✓</span>}
                </button>
              ))}
            </div>

            <button className="btn-primary" style={{ width: '100%', padding: '0.8rem', fontSize: '1rem' }} onClick={() => setStep(2)}>
              Continue as {selectedRole?.label} →
            </button>
            <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
            </p>
          </>
        )}

        {/* ── STEP 2: Account Details ── */}
        {step === 2 && (
          <>
            <h2 style={{ marginBottom: '0.3rem' }}>Account details</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Registering as <strong style={{ color: 'var(--primary)' }}>{selectedRole?.label}</strong>
            </p>

            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">Full Name</label>
              <input className="form-control" type="text" value={form.name} onChange={set('name')} placeholder="e.g. Priya Sharma" required style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">Email Address</label>
              <input className="form-control" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" required style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Password</label>
              <input className="form-control" type="password" value={form.password} onChange={set('password')} placeholder="Minimum 6 characters" required minLength={6} style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn-outline-primary" onClick={() => setStep(1)} style={{ flex: 1, padding: '0.7rem' }}>← Back</button>
              <button className="btn-primary" disabled={loading} style={{ flex: 2, padding: '0.7rem', opacity: loading ? 0.7 : 1 }}
                onClick={() => {
                  if (!form.name || !form.email || !form.password) { toast.error('Please fill all fields'); return; }
                  if (role === 'student') setStep(3); else handleSubmit();
                }}>
                {loading ? 'Creating...' : role === 'student' ? 'Next: Academic Info →' : 'Create Account →'}
              </button>
            </div>
          </>
        )}

        {/* ── STEP 3: Academic Info (Students only) ── */}
        {step === 3 && (
          <>
            <h2 style={{ marginBottom: '0.3rem' }}>Academic profile</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Used for predictions & analytics — you can update this later</p>

            {/* Basic academic info */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px', marginBottom: '1.2rem' }}>
              <div style={{ marginBottom: 14 }}>
                <label className="form-label">Education Level</label>
                <select className="form-control" value={academic.level} onChange={setA('level')} style={{ width: '100%', boxSizing: 'border-box', cursor: 'pointer' }}>
                  {LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                </select>
              </div>
              <div style={{ marginBottom: 14 }}>
                <label className="form-label">Degree Type</label>
                <select className="form-control" value={academic.degreeType} onChange={setA('degreeType')} style={{ width: '100%', boxSizing: 'border-box', cursor: 'pointer' }}>
                  {DEGREE_TYPES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
              </div>
              <div style={{ marginBottom: 14 }}>
                <label className="form-label">Year / Class</label>
                <input className="form-control" value={academic.year} onChange={setA('year')} placeholder="e.g. Year 2, Grade 11" style={{ width: '100%', boxSizing: 'border-box' }} />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label className="form-label">Course / Stream</label>
                <input className="form-control" value={academic.course} onChange={setA('course')} placeholder="e.g. Computer Science" style={{ width: '100%', boxSizing: 'border-box' }} />
              </div>
            </div>

            {/* Performance Metrics */}
            <div style={{ borderTop: '1px solid var(--primary-light)', paddingTop: '1.2rem', marginBottom: '1.2rem' }}>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1rem', color: 'var(--text-dark)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>📊</span> Performance Metrics
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                {[
                  { label: 'Attendance %', k: 'attendance', type: 'number', min: 0, max: 100, ph: '0–100' },
                  { label: 'Missed Classes', k: 'missedClasses', type: 'number', min: 0, ph: '0' },
                  { label: 'Late Submits', k: 'lateSubmissions', type: 'number', min: 0, ph: '0' },
                  { label: 'Study Hrs/Day', k: 'studyHours', type: 'number', min: 0, ph: 'e.g. 4' },
                  { label: 'CGPA (10)', k: 'cgpa', type: 'number', min: 0, max: 10, step: '0.01', ph: 'e.g. 8.4' },
                  { label: 'Prior GPA', k: 'previousGPA', type: 'number', min: 0, step: '0.01', ph: 'e.g. 3.2' },
                ].map(f => (
                  <div key={f.k} style={{ marginBottom: 14 }}>
                    <label className="form-label">{f.label}</label>
                    <input className="form-control" type={f.type} min={f.min} max={f.max} step={f.step} value={academic[f.k]} onChange={setA(f.k)} placeholder={f.ph} style={{ width: '100%', boxSizing: 'border-box' }} />
                  </div>
                ))}
              </div>
            </div>

            {/* Lifestyle Sliders */}
            <div style={{ borderTop: '1px solid var(--primary-light)', paddingTop: '1.2rem', marginBottom: '1.2rem' }}>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1rem', color: 'var(--text-dark)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>🧬</span> Lifestyle Telemetry
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>

                {/* Sleep */}
                <div className="glass-panel" style={{ padding: '1rem', boxShadow: 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>🛌 Sleep</div>
                    <div style={{ fontWeight: 800, color: '#6A5ACD', fontSize: '1.1rem' }}>{academic.sleepHours}<span style={{ fontSize: 12, color: 'var(--text-muted)' }}>h</span></div>
                  </div>
                  <input type="range" min="0" max="14" step="0.5" value={academic.sleepHours} onChange={setA('sleepHours')} style={{ width: '100%', accentColor: 'var(--primary)' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 6 }}><span>0h</span><span>14h</span></div>
                </div>

                {/* Stress */}
                <div className="glass-panel" style={{ padding: '1rem', boxShadow: 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>🔥 Stress</div>
                    <div style={{ fontWeight: 800, color: academic.stressLevel > 7 ? '#EB5757' : academic.stressLevel > 4 ? '#F2994A' : '#27AE60', fontSize: '1.1rem' }}>{academic.stressLevel}<span style={{ fontSize: 12, color: 'var(--text-muted)' }}>/10</span></div>
                  </div>
                  <input type="range" min="1" max="10" step="1" value={academic.stressLevel} onChange={setA('stressLevel')} style={{ width: '100%', accentColor: 'var(--primary)' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 6 }}><span>Zen</span><span>Max</span></div>
                </div>

                {/* Screen Time */}
                <div className="glass-panel" style={{ padding: '1rem', boxShadow: 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>📱 Screen</div>
                    <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem' }}>{academic.screenTime}<span style={{ fontSize: 12, color: 'var(--text-muted)' }}>h</span></div>
                  </div>
                  <input type="range" min="0" max="16" step="0.5" value={academic.screenTime} onChange={setA('screenTime')} style={{ width: '100%', accentColor: 'var(--primary)' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 6 }}><span>0h</span><span>16h</span></div>
                </div>
              </div>
            </div>

            {/* Socio-economic */}
            <div style={{ borderTop: '1px solid var(--primary-light)', paddingTop: '1.2rem', marginBottom: '1.2rem' }}>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1rem', color: 'var(--text-dark)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>📚</span> Socio-economic Data
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div style={{ marginBottom: 14 }}>
                  <label className="form-label">Resource Access (1–5)</label>
                  <select className="form-control" value={academic.resourceAccess} onChange={setA('resourceAccess')} style={{ width: '100%', boxSizing: 'border-box' }}>
                    {[1,2,3,4,5].map(v => <option key={v} value={v}>{v} — {v===1?'Poor':v===5?'Excellent':'Avg'}</option>)}
                  </select>
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label className="form-label">Study Env. (1–5)</label>
                  <select className="form-control" value={academic.studyEnvironment} onChange={setA('studyEnvironment')} style={{ width: '100%', boxSizing: 'border-box' }}>
                    {[1,2,3,4,5].map(v => <option key={v} value={v}>{v} — {v===1?'Turbulent':v===5?'Stable':'Avg'}</option>)}
                  </select>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.9rem', color: 'var(--text-dark)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={academic.internetAccess} onChange={setA('internetAccess')} style={{ width: 16, height: 16, accentColor: 'var(--primary)' }} />
                  Has Internet Access
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.9rem', color: 'var(--text-dark)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={academic.hasDevices} onChange={setA('hasDevices')} style={{ width: 16, height: 16, accentColor: 'var(--primary)' }} />
                  Has Computing Devices
                </label>
              </div>
            </div>

            {/* Subjects & Tests */}
            <div style={{ borderTop: '1px solid var(--primary-light)', paddingTop: '1.2rem', marginBottom: '1.2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1rem', color: 'var(--text-dark)' }}>Subjects & Tests</div>
                <button type="button" onClick={addSubject} className="btn-outline-primary" style={{ fontSize: '0.8rem', padding: '0.35rem 0.9rem' }}>+ Add Subject</button>
              </div>

              {academic.subjects.map((subj, si) => (
                <div key={si} className="glass-panel" style={{ padding: '1rem', marginBottom: 12, boxShadow: 'none' }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
                    <input className="form-control" placeholder="Subject name (e.g. Mathematics)" value={subj.subjectName} onChange={e => updateSubject(si, 'subjectName', e.target.value)} style={{ flex: 1, boxSizing: 'border-box' }} />
                    {academic.subjects.length > 1 && (
                      <button type="button" onClick={() => removeSubject(si)} className="btn-outline-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>✕</button>
                    )}
                  </div>

                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Tests / Assignments</div>
                  {subj.tests.map((t, ti) => (
                    <div key={ti} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 8, marginBottom: 8 }}>
                      <input className="form-control" placeholder="Test name" value={t.testName} onChange={e => updateTest(si, ti, 'testName', e.target.value)} style={{ boxSizing: 'border-box' }} />
                      <input className="form-control" type="number" placeholder="Score" value={t.score} onChange={e => updateTest(si, ti, 'score', e.target.value)} style={{ boxSizing: 'border-box' }} />
                      <input className="form-control" type="number" placeholder="Max" value={t.maxScore} onChange={e => updateTest(si, ti, 'maxScore', e.target.value)} style={{ boxSizing: 'border-box' }} />
                      {subj.tests.length > 1 && (
                        <button type="button" onClick={() => removeTest(si, ti)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1rem' }}>✕</button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => addTest(si)} style={{ background: 'none', border: '1.5px dashed var(--primary-light)', color: 'var(--text-muted)', fontSize: '0.8rem', padding: '5px 12px', borderRadius: 8, cursor: 'pointer' }}>
                    + Add test
                  </button>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: '0.5rem' }}>
              <button className="btn-outline-primary" onClick={() => setStep(2)} style={{ flex: 1, padding: '0.7rem' }}>← Back</button>
              <button className="btn-primary" onClick={handleSubmit} disabled={loading} style={{ flex: 2, padding: '0.7rem', opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Creating account...' : 'Finish & Go to Dashboard →'}
              </button>
            </div>
            <p style={{ textAlign: 'center', marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              You can skip subjects and add them later from your dashboard.
            </p>
          </>
        )}
        </div>
      </div>
    </div>
  );
}
