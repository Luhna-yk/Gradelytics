// pages/StudentDetail.js — Enhanced with Semester CRUD & Deep Editing — Warm Pink Theme
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { studentsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingOverlay } from '../components/ui';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, Cell,
} from 'recharts';
import toast from 'react-hot-toast';

const TT = {
  contentStyle: {
    background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(10px)',
    border: '1px solid var(--primary-light)', borderRadius: 10,
    color: 'var(--text-dark)', fontSize: 12, fontFamily: "'Outfit', sans-serif",
  }
};

const scoreColor = (s) => s >= 65 ? '#27AE60' : s >= 50 ? '#F2994A' : '#EB5757';
const fmtDate = (d) => d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  // Semester editing state
  const [editingSemIndex, setEditingSemIndex] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [saving, setSaving] = useState(false);

  // Add new semester
  const [showAddSem, setShowAddSem] = useState(false);
  const [newSem, setNewSem] = useState({ semesterLabel: '', cgpa: '', tgpa: '', subjects: [{ subjectName: '', tests: [{ testName: '', score: '', maxScore: '' }], assignments: [] }] });

  // Profile editing state
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileForm, setProfileForm] = useState(null);

  useEffect(() => {
    studentsAPI.getOne(id)
      .then(({ data }) => setStudent(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingOverlay message="Loading student profile" />;
  if (!student) return <div style={{ color: 'var(--text-muted)', padding: 40, textAlign: 'center' }}>Student not found.</div>;

  const isConnected = String(student.createdBy) !== String(user?._id || user?.id);
  const pred = student.latestPrediction || student.predictions?.[student.predictions.length - 1];

  const latestGrade = student.grades?.[student.grades.length - 1];
  const radarData = latestGrade?.subjects ?? [];
  const trendData = (student.grades || []).map(g => ({
    sem: g.semester,
    score: g.subjects?.length ? Math.round(g.subjects.reduce((a, b) => a + b.score, 0) / g.subjects.length) : 0,
  }));

  // ── Semester Handlers ──
  const startEdit = (index) => {
    const sem = student.semesters[index];
    setEditingSemIndex(index);
    setEditForm({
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

  const cancelEdit = () => { setEditingSemIndex(null); setEditForm(null); };

  const saveEdit = async () => {
    setSaving(true);
    try {
      const { data } = await studentsAPI.editSemester(id, editingSemIndex, editForm);
      setStudent(data.data);
      setEditingSemIndex(null);
      setEditForm(null);
      toast.success('Semester updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const deleteSemester = async (index) => {
    if (!window.confirm('Delete this semester? This cannot be undone.')) return;
    try {
      const { data } = await studentsAPI.deleteSemester(id, index);
      setStudent(data.data);
      toast.success('Semester deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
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
          assignments: s.assignments.filter(a => a.title).map(a => ({
            title: a.title, score: Number(a.score) || 0, maxScore: Number(a.maxScore) || 100,
          })),
        })),
      };
      const { data } = await studentsAPI.addSemester(id, payload);
      setStudent(data.data);
      setShowAddSem(false);
      setNewSem({ semesterLabel: '', cgpa: '', tgpa: '', subjects: [{ subjectName: '', tests: [{ testName: '', score: '', maxScore: '' }], assignments: [] }] });
      toast.success('Semester added!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add semester');
    } finally { setSaving(false); }
  };

  const startEditProfile = () => {
    setProfileForm({
      name: student.name,
      level: student.level,
      degreeType: student.degreeType || 'N/A',
      year: student.year,
      course: student.course || '',
    });
    setShowEditProfile(true);
  };

  const saveProfileEdit = async () => {
    setSaving(true);
    try {
      const { data } = await studentsAPI.update(id, profileForm);
      setStudent(data.data);
      setShowEditProfile(false);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const deleteStudent = async () => {
    if (!window.confirm('Delete this student completely? This action cannot be undone.')) return;
    try {
      await studentsAPI.remove(id);
      toast.success('Student deleted');
      navigate('/students');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  // ── Edit form helpers ──
  const updateEditSubject = (si, key, val) => {
    setEditForm(f => {
      const subjects = [...f.subjects];
      subjects[si] = { ...subjects[si], [key]: val };
      return { ...f, subjects };
    });
  };
  const updateEditTest = (si, ti, key, val) => {
    setEditForm(f => {
      const subjects = [...f.subjects];
      const tests = [...subjects[si].tests];
      tests[ti] = { ...tests[ti], [key]: val };
      subjects[si] = { ...subjects[si], tests };
      return { ...f, subjects };
    });
  };
  const addEditTest = (si) => {
    setEditForm(f => {
      const subjects = [...f.subjects];
      subjects[si] = { ...subjects[si], tests: [...subjects[si].tests, { testName: '', score: '', maxScore: '' }] };
      return { ...f, subjects };
    });
  };
  const removeEditTest = (si, ti) => {
    setEditForm(f => {
      const subjects = [...f.subjects];
      subjects[si] = { ...subjects[si], tests: subjects[si].tests.filter((_, i) => i !== ti) };
      return { ...f, subjects };
    });
  };
  const addEditSubject = () => {
    setEditForm(f => ({
      ...f, subjects: [...f.subjects, { subjectName: '', marks: '', grade: '', tests: [{ testName: '', score: '', maxScore: '' }], assignments: [] }],
    }));
  };
  const removeEditSubject = (si) => {
    setEditForm(f => ({ ...f, subjects: f.subjects.filter((_, i) => i !== si) }));
  };
  const updateEditAssignment = (si, ai, key, val) => {
    setEditForm(f => {
      const subjects = [...f.subjects];
      const assignments = [...subjects[si].assignments];
      assignments[ai] = { ...assignments[ai], [key]: val };
      subjects[si] = { ...subjects[si], assignments };
      return { ...f, subjects };
    });
  };
  const addEditAssignment = (si) => {
    setEditForm(f => {
      const subjects = [...f.subjects];
      subjects[si] = { ...subjects[si], assignments: [...subjects[si].assignments, { title: '', score: '', maxScore: '' }] };
      return { ...f, subjects };
    });
  };
  const removeEditAssignment = (si, ai) => {
    setEditForm(f => {
      const subjects = [...f.subjects];
      subjects[si] = { ...subjects[si], assignments: subjects[si].assignments.filter((_, i) => i !== ai) };
      return { ...f, subjects };
    });
  };

  // ── New semester form helpers ──
  const updateNewSubject = (si, key, val) => {
    setNewSem(f => { const s = [...f.subjects]; s[si] = { ...s[si], [key]: val }; return { ...f, subjects: s }; });
  };
  const updateNewTest = (si, ti, key, val) => {
    setNewSem(f => { const s = [...f.subjects]; s[si].tests[ti] = { ...s[si].tests[ti], [key]: val }; return { ...f, subjects: s }; });
  };
  const addNewTest = (si) => {
    setNewSem(f => { const s = [...f.subjects]; s[si] = { ...s[si], tests: [...s[si].tests, { testName: '', score: '', maxScore: '' }] }; return { ...f, subjects: s }; });
  };
  const removeNewTest = (si, ti) => {
    setNewSem(f => { const s = [...f.subjects]; s[si] = { ...s[si], tests: s[si].tests.filter((_, i) => i !== ti) }; return { ...f, subjects: s }; });
  };
  const addNewSubject = () => {
    setNewSem(f => ({ ...f, subjects: [...f.subjects, { subjectName: '', tests: [{ testName: '', score: '', maxScore: '' }], assignments: [] }] }));
  };
  const removeNewSubject = (si) => {
    setNewSem(f => ({ ...f, subjects: f.subjects.filter((_, i) => i !== si) }));
  };

  // ── Render subject form for reuse ──
  const renderSubjectForm = (subjects, updateSub, updateTest, addTest, removeTest, addSub, removeSub, updateAssignment, addAssignment, removeAssignment) => (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={s.miniLabel}>Subjects & Tests</div>
        <button type="button" onClick={addSub} className="btn-outline-primary" style={{ fontSize: '0.72rem', padding: '4px 10px' }}>+ Subject</button>
      </div>
      {subjects.map((subj, si) => (
        <div key={si} style={{ background: 'var(--primary-light)', borderRadius: 12, padding: '1rem', marginBottom: 10, border: '1px solid rgba(240,98,146,0.15)' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
            <input className="form-control" placeholder="Subject name" value={subj.subjectName}
              onChange={e => updateSub(si, 'subjectName', e.target.value)}
              style={{ flex: 1, boxSizing: 'border-box' }} />
            <input className="form-control" type="number" placeholder="Marks" value={subj.marks || ''}
              onChange={e => updateSub(si, 'marks', e.target.value)}
              style={{ width: 70, boxSizing: 'border-box' }} />
            <input className="form-control" placeholder="Grade" value={subj.grade || ''}
              onChange={e => updateSub(si, 'grade', e.target.value)}
              style={{ width: 60, boxSizing: 'border-box' }} />
            {subjects.length > 1 && (
              <button type="button" onClick={() => removeSub(si)} style={s.iconBtn}>✕</button>
            )}
          </div>

          {/* Tests */}
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6, fontWeight: 700 }}>Tests</div>
          {subj.tests.map((t, ti) => (
            <div key={ti} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 6, marginBottom: 6 }}>
              <input className="form-control" placeholder="Test name" value={t.testName} onChange={e => updateTest(si, ti, 'testName', e.target.value)} style={{ boxSizing: 'border-box' }} />
              <input className="form-control" type="number" placeholder="Score" value={t.score} onChange={e => updateTest(si, ti, 'score', e.target.value)} style={{ boxSizing: 'border-box' }} />
              <input className="form-control" type="number" placeholder="Max" value={t.maxScore} onChange={e => updateTest(si, ti, 'maxScore', e.target.value)} style={{ boxSizing: 'border-box' }} />
              {subj.tests.length > 1 && <button type="button" onClick={() => removeTest(si, ti)} style={s.iconBtn}>✕</button>}
            </div>
          ))}
          <button type="button" onClick={() => addTest(si)} style={s.addLink}>+ Add test</button>

          {/* Assignments */}
          {updateAssignment && (
            <>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6, marginTop: 10, fontWeight: 700 }}>Assignments</div>
              {(subj.assignments || []).map((a, ai) => (
                <div key={ai} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 6, marginBottom: 6 }}>
                  <input className="form-control" placeholder="Title" value={a.title} onChange={e => updateAssignment(si, ai, 'title', e.target.value)} style={{ boxSizing: 'border-box' }} />
                  <input className="form-control" type="number" placeholder="Score" value={a.score} onChange={e => updateAssignment(si, ai, 'score', e.target.value)} style={{ boxSizing: 'border-box' }} />
                  <input className="form-control" type="number" placeholder="Max" value={a.maxScore} onChange={e => updateAssignment(si, ai, 'maxScore', e.target.value)} style={{ boxSizing: 'border-box' }} />
                  <button type="button" onClick={() => removeAssignment(si, ai)} style={s.iconBtn}>✕</button>
                </div>
              ))}
              <button type="button" onClick={() => addAssignment(si)} style={s.addLink}>+ Add assignment</button>
            </>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="animate-fade-up" style={{ padding: 8 }}>
      {/* BACK */}
      <button onClick={() => navigate('/students')} style={s.back}>← Back to Students</button>

      {/* HEADER */}
      <div style={s.header}>
        <div style={s.avatar}>{student.name.charAt(0)}</div>
        <div>
          <h2 style={{ margin: '0 0 4px 0', color: 'var(--text-dark)' }}>{student.name}</h2>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8 }}>
            {student.studentId} · {student.level}
            <span style={{
              padding: '2px 8px', borderRadius: 6, fontSize: '0.65rem', fontWeight: 700,
              background: isConnected ? 'rgba(39,174,96,0.1)' : 'var(--primary-light)',
              color: isConnected ? '#27AE60' : 'var(--text-muted)', textTransform: 'uppercase',
            }}>
              {isConnected ? 'Connected' : 'Created'}
            </span>
          </div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          {(user?.role === 'admin' || (user?.role === 'teacher' && !isConnected)) && (
            <>
              <button className="btn-outline-primary" onClick={startEditProfile} style={{ padding: '8px 16px' }}>✏️ Edit Info</button>
              <button onClick={deleteStudent} style={{
                background: 'rgba(235,87,87,0.1)', border: '1px solid rgba(235,87,87,0.2)', color: '#EB5757',
                padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontWeight: 600,
              }}>🗑️ Delete</button>
            </>
          )}
          <button className="btn-primary" onClick={() => navigate(`/predict/${id}`)} style={{ padding: '8px 20px' }}>
            ⚡ Run Prediction
          </button>
        </div>
      </div>

      {/* Edit Profile Form */}
      {showEditProfile && (
        <div className="glass-panel animate-fade-up" style={{ padding: '1.5rem', marginBottom: 20, border: '2px solid var(--primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div style={s.miniLabel}>✏️ Edit Profile Info</div>
            <button onClick={() => setShowEditProfile(false)} style={s.iconBtn}>✕</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div>
              <label className="form-label">Full Name</label>
              <input className="form-control" value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label className="form-label">Level</label>
              <select className="form-control" value={profileForm.level} onChange={e => setProfileForm(f => ({ ...f, level: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }}>
                <option value="School">School</option>
                <option value="University">University</option>
                <option value="Vocational">Vocational</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="form-label">Degree Type</label>
              <select className="form-control" value={profileForm.degreeType} onChange={e => setProfileForm(f => ({ ...f, degreeType: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }}>
                <option value="N/A">N/A</option>
                <option value="Graduation">Graduation</option>
                <option value="Postgraduation">Postgraduation</option>
                <option value="PhD">PhD</option>
                <option value="Diploma">Diploma</option>
                <option value="Certificate">Certificate</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="form-label">Year / Grade</label>
              <input className="form-control" value={profileForm.year} onChange={e => setProfileForm(f => ({ ...f, year: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Course / Stream</label>
              <input className="form-control" value={profileForm.course} onChange={e => setProfileForm(f => ({ ...f, course: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button className="btn-outline-primary" onClick={() => setShowEditProfile(false)} style={{ flex: 1, padding: '8px' }}>Cancel</button>
            <button className="btn-primary" onClick={saveProfileEdit} disabled={saving || !profileForm.name.trim()} style={{ flex: 2, padding: '8px', opacity: saving ? 0.7 : 1 }}>
              {saving ? 'Saving...' : '💾 Save Changes'}
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Attendance', value: student.attendance + '%', icon: '📅', color: student.attendance >= 75 ? '#27AE60' : '#F2994A' },
          { label: 'Study Hours', value: student.studyHours + 'h', icon: '📚', color: 'var(--primary)' },
          { label: 'GPA', value: student.previousGPA, icon: '🎓', color: '#6C5CE7' },
          { label: 'CGPA', value: student.cgpa || '—', icon: '⭐', color: '#F2994A' },
        ].map((k, i) => (
          <div key={i} className="glass-panel stat-card">
            <div className={`stat-icon pink`} style={{ fontSize: 18 }}>{k.icon}</div>
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: k.color, fontFamily: "'Outfit', sans-serif" }}>{k.value}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div className="glass-panel" style={{ padding: '1.2rem' }}>
          <div style={s.miniLabel}>🕸️ Subject Radar</div>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--primary-light)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                <Radar dataKey="score" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          ) : <div style={s.empty}>No subject data</div>}
        </div>

        <div className="glass-panel" style={{ padding: '1.2rem' }}>
          <div style={s.miniLabel}>📈 Score Trend</div>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--primary-light)" />
                <XAxis dataKey="sem" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                <Tooltip {...TT} />
                <Line type="monotone" dataKey="score" stroke="var(--primary)" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <div style={s.empty}>No trend data</div>}
        </div>
      </div>

      {/* Latest Prediction */}
      {pred && (
        <div className="glass-panel" style={{ padding: '1.2rem', marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={s.miniLabel}>🔮 Latest Prediction</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>🕐 {fmtDate(pred.generatedAt)}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 10 }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: scoreColor(pred.predictedFinalScore), fontFamily: "'Outfit', sans-serif" }}>
              {pred.predictedFinalScore}%
            </div>
            <span style={{
              fontSize: 10, fontWeight: 800, padding: '4px 12px', borderRadius: 12,
              background: scoreColor(pred.predictedFinalScore) + '18', color: scoreColor(pred.predictedFinalScore),
            }}>
              {pred.riskLevel || (pred.predictedFinalScore >= 65 ? 'Low Risk' : pred.predictedFinalScore >= 50 ? 'Medium Risk' : 'High Risk')}
            </span>
          </div>
        </div>
      )}

      {/* ═══════ SEMESTERS SECTION ═══════ */}
      <div style={{ marginTop: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0, color: 'var(--text-dark)' }}>📖 Semester Records</h3>
          {(!isConnected || user?.role === 'admin') && (
            <button className="btn-primary" onClick={() => setShowAddSem(true)} style={{ padding: '6px 16px', fontSize: '0.8rem' }}>
              ➕ Add Latest Data
            </button>
          )}
        </div>

        {/* Add New Semester Form */}
        {showAddSem && (
          <div className="glass-panel animate-fade-up" style={{ padding: '1.5rem', marginBottom: 16, border: '2px solid var(--primary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={s.miniLabel}>➕ Add New Semester</div>
              <button onClick={() => setShowAddSem(false)} style={s.iconBtn}>✕</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
              <div>
                <label className="form-label">Semester Label</label>
                <input className="form-control" value={newSem.semesterLabel} onChange={e => setNewSem(f => ({ ...f, semesterLabel: e.target.value }))} placeholder="e.g. Year 2 – Sem 1" style={{ width: '100%', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label className="form-label">CGPA (0-10)</label>
                <input className="form-control" type="number" step="0.01" value={newSem.cgpa} onChange={e => setNewSem(f => ({ ...f, cgpa: e.target.value }))} placeholder="e.g. 8.5" style={{ width: '100%', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label className="form-label">TGPA (0-10)</label>
                <input className="form-control" type="number" step="0.01" value={newSem.tgpa} onChange={e => setNewSem(f => ({ ...f, tgpa: e.target.value }))} placeholder="e.g. 8.0" style={{ width: '100%', boxSizing: 'border-box' }} />
              </div>
            </div>

            {renderSubjectForm(
              newSem.subjects, updateNewSubject, updateNewTest, addNewTest, removeNewTest, addNewSubject, removeNewSubject,
              null, null, null
            )}

            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button className="btn-outline-primary" onClick={() => setShowAddSem(false)} style={{ flex: 1, padding: '8px' }}>Cancel</button>
              <button className="btn-primary" onClick={addSemester} disabled={saving || !newSem.semesterLabel.trim()} style={{ flex: 2, padding: '8px', opacity: saving ? 0.7 : 1 }}>
                {saving ? 'Saving...' : 'Save Semester →'}
              </button>
            </div>
          </div>
        )}

        {/* Existing Semesters */}
        {(!student.semesters || student.semesters.length === 0) && !showAddSem && (
          <div className="glass-panel" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 40, opacity: 0.2, marginBottom: 10 }}>📖</div>
            <div style={{ fontSize: '0.85rem' }}>No semesters recorded yet. Click "Add Latest Data" to start.</div>
          </div>
        )}

        {(student.semesters || []).map((sem, idx) => (
          <div key={idx} className="glass-panel" style={{ padding: '1.2rem', marginBottom: 12 }}>
            {editingSemIndex === idx ? (
              /* ── EDIT MODE ── */
              <div className="animate-fade-up">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div style={s.miniLabel}>✏️ Editing: {sem.semesterLabel}</div>
                  <button onClick={cancelEdit} style={s.iconBtn}>✕</button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
                  <div>
                    <label className="form-label">Label</label>
                    <input className="form-control" value={editForm.semesterLabel} onChange={e => setEditForm(f => ({ ...f, semesterLabel: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label className="form-label">CGPA</label>
                    <input className="form-control" type="number" step="0.01" value={editForm.cgpa} onChange={e => setEditForm(f => ({ ...f, cgpa: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label className="form-label">TGPA</label>
                    <input className="form-control" type="number" step="0.01" value={editForm.tgpa} onChange={e => setEditForm(f => ({ ...f, tgpa: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }} />
                  </div>
                </div>

                {renderSubjectForm(
                  editForm.subjects, updateEditSubject, updateEditTest, addEditTest, removeEditTest, addEditSubject, removeEditSubject,
                  updateEditAssignment, addEditAssignment, removeEditAssignment
                )}

                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button className="btn-outline-primary" onClick={cancelEdit} style={{ flex: 1, padding: '8px' }}>Cancel</button>
                  <button className="btn-primary" onClick={saveEdit} disabled={saving} style={{ flex: 2, padding: '8px', opacity: saving ? 0.7 : 1 }}>
                    {saving ? 'Saving...' : '💾 Save Changes'}
                  </button>
                </div>
              </div>
            ) : (
              /* ── VIEW MODE ── */
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-dark)', fontFamily: "'Outfit', sans-serif" }}>
                      📖 {sem.semesterLabel}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      📅 Added: {fmtDate(sem.recordedAt)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {sem.cgpa && (
                      <span style={{
                        padding: '4px 10px', borderRadius: 8, fontSize: '0.72rem', fontWeight: 700,
                        background: 'var(--primary-light)', color: 'var(--primary-dark)',
                      }}>
                        CGPA: {sem.cgpa}
                      </span>
                    )}
                    {sem.tgpa && (
                      <span style={{
                        padding: '4px 10px', borderRadius: 8, fontSize: '0.72rem', fontWeight: 700,
                        background: 'rgba(39,174,96,0.1)', color: '#27AE60',
                      }}>
                        TGPA: {sem.tgpa}
                      </span>
                    )}
                  </div>
                </div>

                {/* Subjects list */}
                {sem.subjects?.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8, marginTop: 12 }}>
                    {sem.subjects.map((subj, si) => (
                      <div key={si} style={{
                        background: 'var(--primary-light)', borderRadius: 10, padding: '8px 12px',
                        border: '1px solid rgba(240,98,146,0.15)',
                      }}>
                        <div style={{ fontWeight: 600, fontSize: '0.8rem', color: 'var(--text-dark)', fontFamily: "'Outfit', sans-serif" }}>{subj.subjectName}</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          {subj.tests?.length || 0} tests
                          {subj.marks ? ` · ${subj.marks}/100` : ''}
                          {subj.grade ? ` · ${subj.grade}` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                {(!isConnected || user?.role === 'admin') && (
                  <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                    <button onClick={() => startEdit(idx)} className="btn-outline-primary" style={{ padding: '5px 14px', fontSize: '0.75rem' }}>
                      ✏️ Edit
                    </button>
                    <button onClick={() => deleteSemester(idx)}
                      style={{
                        background: 'rgba(235,87,87,0.08)', border: '1px solid rgba(235,87,87,0.2)', color: '#EB5757',
                        fontSize: '0.75rem', padding: '5px 14px', borderRadius: 8, cursor: 'pointer', fontWeight: 600,
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Styles ──
const s = {
  back: {
    background: 'rgba(255,255,255,0.8)', border: '1.5px solid var(--primary-light)',
    color: 'var(--text-muted)', fontSize: '0.78rem', padding: '6px 14px', borderRadius: 10,
    cursor: 'pointer', marginBottom: 20, fontWeight: 700,
  },
  header: { display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 },
  avatar: {
    width: 56, height: 56, borderRadius: 16,
    background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 800, fontSize: 22, fontFamily: "'Outfit', sans-serif", flexShrink: 0,
  },
  miniLabel: {
    fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase',
    letterSpacing: '0.08em', fontWeight: 800, marginBottom: 10,
    fontFamily: "'Outfit', sans-serif",
  },
  empty: { textAlign: 'center', color: 'var(--text-muted)', padding: '50px 0', fontSize: '0.85rem' },
  iconBtn: {
    background: 'rgba(235,87,87,0.08)', border: '1px solid rgba(235,87,87,0.2)', color: '#EB5757',
    padding: '4px 8px', borderRadius: 6, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700,
  },
  addLink: {
    background: 'none', border: '1.5px dashed var(--primary-light)', color: 'var(--text-muted)',
    fontSize: '0.72rem', padding: '4px 10px', borderRadius: 8, cursor: 'pointer', marginTop: 4,
  },
};