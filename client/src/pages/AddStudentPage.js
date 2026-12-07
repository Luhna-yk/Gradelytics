// pages/AddStudentPage.js — Advanced Profile Builder with UI enhancements
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentsAPI } from '../services/api';
import { PageHeader, Card, PanelTitle } from '../components/ui';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const LEVELS = ['School', 'University', 'Vocational', 'Other'];
const DEGREE_TYPES = ['N/A', 'Graduation', 'Postgraduation', 'PhD', 'Diploma', 'Certificate', 'Other'];

export default function AddStudentPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const roleColor = 'var(--accent-blue)'; 

  const [mode, setMode] = useState('add');
  const [loading, setLoading] = useState(false);
  const [searchId, setSearchId] = useState('');
  const [found, setFound] = useState(null);

  const [form, setForm] = useState({
    studentId: '', name: '', email: '', level: 'University', degreeType: 'Graduation',
    year: '', course: '', 
    // Core Academics
    attendance: 85, missedClasses: 0, lateSubmissions: 0, studyHours: 4, cgpa: 0, previousGPA: 0,
    consistencyScore: 70,
    // Lifestyle
    sleepHours: 7, stressLevel: 5, screenTime: 3,
    // Socio-economic
    resourceAccess: 3, studyEnvironment: 3, internetAccess: true, hasDevices: true,
  });

  const set = (k) => (e) => {
    const isCheckbox = e.target.type === 'checkbox';
    setForm(f => ({ ...f, [k]: isCheckbox ? e.target.checked : e.target.value }));
  };

  const inp = { width: '100%', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', color: 'var(--text-primary)', fontSize: 13, outline: 'none' };
  const lbl = { display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6, fontWeight: 600 };
  const sec = { marginBottom: 24, paddingBottom: 24, borderBottom: '1px solid var(--border)' };

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        attendance: Number(form.attendance),
        missedClasses: Number(form.missedClasses),
        lateSubmissions: Number(form.lateSubmissions),
        studyHours: Number(form.studyHours),
        cgpa: Number(form.cgpa),
        previousGPA: Number(form.previousGPA),
        consistencyScore: Number(form.consistencyScore),
        lifestyle: {
          sleepHours: Number(form.sleepHours),
          stressLevel: Number(form.stressLevel),
          screenTime: Number(form.screenTime),
        },
        socioeconomic: {
          resourceAccess: Number(form.resourceAccess),
          studyEnvironment: Number(form.studyEnvironment),
          internetAccess: form.internetAccess,
          hasDevices: form.hasDevices,
        }
      };

      const { data } = await studentsAPI.create(payload);
      toast.success('Student Profile generated!');
      navigate(`/students/${data.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchId.trim()) return;
    setLoading(true);
    setFound(null);
    try {
      const { data } = await studentsAPI.search({ uniqueId: searchId.trim() });
      setFound(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Student not found');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={() => navigate('/students')} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '6px 14px', borderRadius: 6, cursor: 'pointer', marginBottom: 24 }}>
        ← Back to Students
      </button>

      <PageHeader title="Student Profiles" subtitle="Build or locate comprehensive student data models" />

      {/* MODE TABS */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border)' }}>
        {[{ id: 'add', label: '✨ Build Comprehesive Profile' }, { id: 'search', label: '🔍 Locate Existing via ID' }].map(m => (
          <button key={m.id} onClick={() => setMode(m.id)} style={{ background: 'none', border: 'none', borderBottom: mode === m.id ? `2px solid ${roleColor}` : '2px solid transparent', color: mode === m.id ? roleColor : 'var(--text-muted)', padding: '10px 16px', cursor: 'pointer', fontWeight: 600 }}>
            {m.label}
          </button>
        ))}
      </div>

      {mode === 'search' && (
        <Card style={{ maxWidth: 560 }}>
          <PanelTitle>Profile Linker</PanelTitle>
          <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            <input style={{ ...inp, flex: 1 }} placeholder="e.g. USER-2024-ABCD" value={searchId} onChange={e => setSearchId(e.target.value)} />
            <button onClick={handleSearch} style={{ background: `${roleColor}15`, border: `1px solid ${roleColor}`, color: roleColor, padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>
              {loading ? '...' : 'Locate'}
            </button>
          </div>
          {found && (
            <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', padding: 16, borderRadius: 10 }}>
              <strong style={{ color: 'var(--text-primary)' }}>{found.name}</strong>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{found.level} · {found.course}</div>
              <button onClick={() => navigate(`/students/${found._id}`)} style={{ marginTop: 10, width: '100%', background: roleColor, color: '#fff', border: 'none', padding: 10, borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Open Profile</button>
            </div>
          )}
        </Card>
      )}

      {mode === 'add' && (
        <div style={{ maxWidth: 840 }}>
          <form onSubmit={handleAdd}>
            <Card style={{ marginBottom: 20, padding: 32 }}>

              {/* SECTION: Identity */}
              <div style={sec}>
                <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 24 }}>🪪</span> Identity & Demographics
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
                  <div><label style={lbl}>Student ID *</label><input style={inp} value={form.studentId} onChange={set('studentId')} placeholder="e.g. STU-001" required /></div>
                  <div><label style={lbl}>Full Name *</label><input style={inp} value={form.name} onChange={set('name')} placeholder="Priya Sharma" required /></div>
                  <div><label style={lbl}>Email Address</label><input style={inp} type="email" value={form.email} onChange={set('email')} placeholder="priya@school.edu" /></div>
                  
                  <div><label style={lbl}>Level *</label>
                    <select style={{ ...inp, cursor: 'pointer' }} value={form.level} onChange={set('level')}>
                      {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                  <div><label style={lbl}>Degree Type</label>
                    <select style={{ ...inp, cursor: 'pointer' }} value={form.degreeType} onChange={set('degreeType')}>
                      {DEGREE_TYPES.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div><label style={lbl}>Program / Major</label><input style={inp} value={form.course} onChange={set('course')} placeholder="e.g. Data Science" /></div>
                  <div><label style={lbl}>Year / Grade *</label><input style={inp} value={form.year} onChange={set('year')} placeholder="Year 2" required /></div>
                </div>
              </div>

              {/* SECTION: Performance & Behavior */}
              <div style={sec}>
                <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 24 }}>📊</span> Academic Performance & Behavior
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
                  <div><label style={lbl} title="Out of 10">CGPA (0 - 10)</label><input style={inp} type="number" step="0.1" value={form.cgpa} onChange={set('cgpa')} /></div>
                  <div><label style={lbl} title="Out of 4">Previous GPA</label><input style={inp} type="number" step="0.1" value={form.previousGPA} onChange={set('previousGPA')} /></div>
                  <div><label style={lbl}>Current Attendance (%)</label><input style={inp} type="number" min="0" max="100" value={form.attendance} onChange={set('attendance')} /></div>
                  
                  <div><label style={lbl}>Daily Study (hrs)</label><input style={inp} type="number" value={form.studyHours} onChange={set('studyHours')} /></div>
                  <div><label style={lbl}>Missed Classes</label><input style={inp} type="number" value={form.missedClasses} onChange={set('missedClasses')} /></div>
                  <div><label style={lbl}>Late Submissions</label><input style={inp} type="number" value={form.lateSubmissions} onChange={set('lateSubmissions')} /></div>
                </div>
              </div>

              {/* SECTION: Lifestyle */}
              <div style={sec}>
                <div style={{ borderRadius: 12, overflow: 'hidden', marginBottom: 20, position: 'relative', height: 120, border: '1px solid rgba(0,0,0,0.1)' }}>
                   <img src="/assets/lifestyle_banner.png" alt="Lifestyle AI Background" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                   <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(15,15,20,0.85), rgba(15,15,20,0.2))', display: 'flex', alignItems: 'center', padding: '0 24px' }}>
                     <div>
                       <div style={{ fontSize: 24, fontWeight: 800, color: '#fff', letterSpacing: '0.02em', marginBottom: 6 }}>🧬 AI Lifestyle Telemetry</div>
                       <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>Drag the interactive sliders below to tune wellness parameters.</div>
                     </div>
                   </div>
                </div>

                <div style={{ border: '1px solid var(--accent-orange)', background: 'rgba(255,165,0,0.05)', padding: 16, borderRadius: 10, marginBottom: 20, color: 'var(--text-primary)', fontSize: 13, lineHeight: 1.5 }}>
                  <strong>AI Note:</strong> These advanced telemetry fields heavily influence the AI's dropout risk and pass-probability pipelines. Accurate completion ensures high-fidelity recommendations.
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
                  
                  {/* SLEEP SLIDER */}
                  <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 14, padding: 20, cursor: 'grab' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>🛌 Sleep Nightly</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent-blue)' }}>{form.sleepHours}<span style={{fontSize:14, color:'var(--text-muted)'}}>h</span></div>
                    </div>
                    <input type="range" min="0" max="14" step="0.5" value={form.sleepHours} onChange={set('sleepHours')} style={{ width: '100%', accentColor: 'var(--accent-blue)', height: 6, borderRadius: 3 }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', marginTop: 10, fontWeight: 600 }}><span>0h (Burnout)</span><span>8h</span><span>14h</span></div>
                  </div>

                  {/* STRESS SLIDER */}
                  <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 14, padding: 20, cursor: 'grab' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>🔥 Stress Level</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: form.stressLevel > 7 ? 'var(--accent-red)' : form.stressLevel > 4 ? 'var(--accent-orange)' : 'var(--accent-green)' }}>{form.stressLevel}<span style={{fontSize:14, color:'var(--text-muted)'}}>/10</span></div>
                    </div>
                    <input type="range" min="1" max="10" step="1" value={form.stressLevel} onChange={set('stressLevel')} style={{ width: '100%', accentColor: form.stressLevel > 7 ? 'var(--accent-red)' : form.stressLevel > 4 ? 'var(--accent-orange)' : 'var(--accent-green)', height: 6, borderRadius: 3 }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', marginTop: 10, fontWeight: 600 }}><span>1 (Zen)</span><span>10 (Overwhelmed)</span></div>
                  </div>

                  {/* SCREEN TIME SLIDER */}
                  <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 14, padding: 20, cursor: 'grab' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>📱 Fun Screen Time</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent-purple)' }}>{form.screenTime}<span style={{fontSize:14, color:'var(--text-muted)'}}>h</span></div>
                    </div>
                    <input type="range" min="0" max="16" step="0.5" value={form.screenTime} onChange={set('screenTime')} style={{ width: '100%', accentColor: 'var(--accent-purple)', height: 6, borderRadius: 3 }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', marginTop: 10, fontWeight: 600 }}><span>0h</span><span>16h</span></div>
                  </div>

                </div>
              </div>

              {/* SECTION: Socio-Economic */}
              <div style={sec}>
                <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 24 }}>📚</span> Socio-economic Access
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  <div>
                    <label style={lbl}>Resource Access Quality (1-5)</label>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>Availability of books, tutoring, quiet spaces.</div>
                    <select style={inp} value={form.resourceAccess} onChange={set('resourceAccess')}>
                      {[1,2,3,4,5].map(v => <option key={v} value={v}>{v} - {v===1?'Poor':v===5?'Excellent':'Average'}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={lbl}>Environment Stability (1-5)</label>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>Safety and stability of home environment.</div>
                    <select style={inp} value={form.studyEnvironment} onChange={set('studyEnvironment')}>
                      {[1,2,3,4,5].map(v => <option key={v} value={v}>{v} - {v===1?'Turbulent':v===5?'Highly Stable':'Average'}</option>)}
                    </select>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--bg-elevated)', padding: 14, borderRadius: 8, cursor: 'pointer', border: '1px solid var(--border)' }}>
                    <input type="checkbox" checked={form.internetAccess} onChange={set('internetAccess')} style={{ width: 18, height: 18, accentColor: roleColor }} />
                    <span style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 600 }}>Has reliable broadband/internet access at home 🌐</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--bg-elevated)', padding: 14, borderRadius: 8, cursor: 'pointer', border: '1px solid var(--border)' }}>
                    <input type="checkbox" checked={form.hasDevices} onChange={set('hasDevices')} style={{ width: 18, height: 18, accentColor: roleColor }} />
                    <span style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 600 }}>Has personal computing devices (Laptop/PC) 💻</span>
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 10 }}>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    background: roleColor,
                    color: '#fff',
                    border: 'none',
                    padding: '16px 40px',
                    borderRadius: 10,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontSize: 16,
                    fontWeight: 800,
                    boxShadow: `0 8px 16px ${roleColor}40`,
                    transition: 'all 0.2s',
                    opacity: loading ? 0.7 : 1
                  }}
                >
                  {loading ? 'Building Profile Archive...' : 'Generate Profile Data'}
                </button>
              </div>

            </Card>
          </form>
        </div>
      )}
    </div>
  );
}