// pages/Dashboard.js — Role-based Dashboard — Warm Pink Theme
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI, analyticsAPI, feedbackAPI, studentsAPI } from '../services/api';
import { Card, PanelTitle, LoadingOverlay } from '../components/ui';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RTC, ResponsiveContainer,
  LineChart, Line, PieChart, Pie
} from 'recharts';

const TT = {
  contentStyle: {
    background: 'rgba(255,255,255,0.95)',
    backdropFilter: 'blur(8px)',
    border: '1px solid var(--primary-light)',
    borderRadius: 10,
    color: 'var(--text-dark)',
    fontSize: 12,
    fontFamily: "'Outfit', sans-serif",
  }
};

export default function Dashboard() {
  const { user, t } = useAuth();
  const navigate = useNavigate();

  const isStudent = user?.role === 'student';

  const [loading, setLoading] = useState(true);
  const [myRecord, setMyRecord] = useState(null);
  const [unreadFeedback, setUnreadFeedback] = useState(0);
  const [overview, setOverview] = useState(null);
  const [trends, setTrends] = useState([]);
  const [atRisk, setAtRisk] = useState([]);

  // Inquiries support
  const [inquiryText, setInquiryText] = useState('');
  const [inquiries, setInquiries] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        if (isStudent) {
          // main data
          const [{ data: reqData }, { data: fbData }] = await Promise.all([
            authAPI.myStudentRecord(),
            feedbackAPI.getMy()
          ]);
          setMyRecord(reqData.data);
          setUnreadFeedback(fbData.data?.filter(f => !f.isRead).length || 0);

          // inquiries (fetched separately so it doesn't break main load)
          studentsAPI.myInquiries().then(({ data }) => setInquiries(data.data || [])).catch(() => {});
        } else {
          const [ov, tr, ar] = await Promise.all([
            analyticsAPI.overview(),
            analyticsAPI.trends(),
            analyticsAPI.atRisk()
          ]);
          setOverview(ov.data.data);
          setTrends(tr.data.data || []);
          setAtRisk(ar.data.data || []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isStudent]);

  const handleSendInquiry = async (e) => {
    e.preventDefault();
    if (!inquiryText.trim()) return;
    setSubmitting(true);
    try {
      await studentsAPI.submitInquiry(inquiryText);
      toast.success('Question sent to admin!');
      setInquiryText('');
      const { data } = await studentsAPI.myInquiries();
      setInquiries(data.data || []);
    } catch {
      toast.error('Failed to send question');
    } finally {
      setSubmitting(false);
    }
  };



  if (loading) return <LoadingOverlay message={t('loading')} />;

  // ─── STUDENT VIEW ──────────────────────────────────────────────────────────
  if (isStudent) {
    const pred = myRecord?.predictions?.[myRecord.predictions.length - 1];
    const latestSem = myRecord?.semesters?.[myRecord.semesters.length - 1];

    const attData = [
      { name: 'Attended', value: myRecord?.attendance || 0, fill: 'var(--primary)' },
      { name: 'Missed', value: 100 - (myRecord?.attendance || 0), fill: '#FCE4EC' }
    ];

    const predHistory = myRecord?.predictions?.map((p, i) => ({
      run: i, score: p.predictedFinalScore
    })) || [];

    const scoreColor = (s) => s >= 65 ? '#27AE60' : s >= 50 ? '#F2994A' : '#EB5757';

    return (
      <div className="animate-fade-up" style={{ padding: 8 }}>
        {/* Page Header */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ marginBottom: '0.25rem' }}>
            {t('welcome')}, <span style={{ color: 'var(--primary)' }}>{user?.name?.split(' ')[0]}</span> 👋
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>{new Date().toLocaleDateString(user?.locale || 'en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>

        {/* Top Row: ID Card + Mini KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(200px, 1.5fr)', gap: 20, marginBottom: 20 }}>

          {/* Identity Card */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{t('uniqueId')}</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)', fontFamily: "'Outfit', sans-serif" }}>{user?.uniqueId}</div>
                <div style={{ marginTop: 4, fontWeight: 600, color: 'var(--text-dark)', fontFamily: "'Outfit', sans-serif" }}>{myRecord?.degreeType} {myRecord?.course ? `(${myRecord?.course})` : ''}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{myRecord?.level} · {myRecord?.year}</div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexDirection: 'column', alignItems: 'flex-end' }}>
                <button
                  onClick={() => navigate('/my-profile')}
                  className="btn-outline-primary"
                  style={{ fontSize: '0.75rem', padding: '0.35rem 0.8rem' }}
                >
                  {t('editProfile')}
                </button>
                {unreadFeedback > 0 && (
                  <button
                    onClick={() => navigate('/feedback/inbox')}
                    style={{ background: 'linear-gradient(135deg, var(--primary-light), var(--glass-bg))', color: 'var(--primary-dark)', border: '1px solid var(--primary-light)', padding: '6px 12px', borderRadius: 20, fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    💬 {unreadFeedback} {t('unreadFeedback')}
                  </button>
                )}
              </div>
            </div>
            {pred && (
              <div style={{ marginTop: 'auto', background: 'var(--primary-light)', borderRadius: 14, padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t('predictedScore')}</div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: scoreColor(pred.predictedFinalScore), fontFamily: "'Outfit', sans-serif" }}>{pred.predictedFinalScore}%</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t('riskLevel')}</div>
                  <div style={{ fontWeight: 700, fontFamily: "'Outfit', sans-serif", color: scoreColor(pred.predictedFinalScore) }}>{pred.riskLevel}</div>
                </div>
              </div>
            )}
          </div>

          {/* Mini KPI charts */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="glass-panel" style={{ padding: '1.2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div className="stat-icon pink" style={{ marginBottom: 10 }}>📊</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8, letterSpacing: '0.06em' }}>{t('attendance')}</div>
              <div style={{ position: 'relative', width: 100, height: 100 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={attData} innerRadius={35} outerRadius={45} dataKey="value" stroke="none">
                      {attData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-dark)', fontFamily: "'Outfit', sans-serif" }}>{myRecord?.attendance}%</div>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.2rem', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div className="stat-icon orange" style={{ width: 36, height: 36, fontSize: '1rem', borderRadius: 10 }}>📈</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{t('scoreHistory')}</div>
              </div>
              {predHistory.length > 0 ? (
                <div style={{ width: '100%', height: 80 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={predHistory}>
                      <Line type="monotone" dataKey="score" stroke="var(--primary)" strokeWidth={2} dot={{ r: 3, fill: 'var(--primary)' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>No predictions run</div>
              )}
            </div>

            <div className="glass-panel stat-card" style={{ gridColumn: 'span 2', padding: '1rem 1.2rem' }}>
              <div className="stat-icon teal">🎓</div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{t('cgpa')}</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-dark)', fontFamily: "'Outfit', sans-serif" }}>{myRecord?.cgpa || '—'}</div>
              </div>
              <div style={{ marginLeft: 'auto' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{t('studyHours')}</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--secondary)', fontFamily: "'Outfit', sans-serif" }}>{myRecord?.studyHours || '—'}h</div>
              </div>
            </div>
          </div>
        </div>

        {/* Current Semester Subjects */}
        {latestSem && (
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h4 style={{ marginBottom: '1rem', color: 'var(--primary-dark)' }}>Current Semester: {latestSem.semesterLabel}</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
              {latestSem.subjects?.map((subj, i) => (
                <div key={i} style={{ background: 'var(--primary-light)', borderRadius: 12, padding: '0.8rem 1rem', border: '1px solid rgba(240,98,146,0.2)' }}>
                  <div style={{ fontWeight: 600, color: 'var(--text-dark)', fontSize: '0.9rem', marginBottom: 4, fontFamily: "'Outfit', sans-serif" }}>{subj.subjectName}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{subj.tests?.length || 0} tests recorded</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Support & Inquiries */}
        <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: 'minmax(400px, 1.2fr) 1fr', gap: 20 }}>
          <Card>
            <PanelTitle accent="var(--primary)">Ask Admin a Question 💬</PanelTitle>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 16 }}>
              Need help understanding your predictions? Ask an administrator directly.
            </p>
            <form onSubmit={handleSendInquiry}>
              <textarea
                style={{ width: '100%', minHeight: 80, padding: 12, borderRadius: 12, background: 'rgba(255,255,255,0.8)', border: '1px solid var(--primary-light)', fontSize: 13, color: 'var(--text-dark)', outline: 'none', fontFamily: "'Outfit', sans-serif" }}
                placeholder="Type your question here..."
                value={inquiryText}
                onChange={e => setInquiryText(e.target.value)}
              />
              <button 
                className="btn-primary" 
                type="submit" 
                disabled={submitting}
                style={{ width: '100%', padding: '0.7rem', marginTop: 12, fontSize: '0.85rem' }}
              >
                {submitting ? 'Sending...' : 'Send Inquiry →'}
              </button>
            </form>
          </Card>

          <Card>
            <PanelTitle>My Support Inquiries</PanelTitle>
            {inquiries.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '30px 0' }}>No inquiries yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 200, overflowY: 'auto', paddingRight: 4 }}>
                {inquiries.map((iq, i) => (
                  <div key={i} style={{ padding: 12, borderRadius: 10, background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(240,98,146,0.1)' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-dark)', marginBottom: 4 }}>Q: {iq.question}</div>
                    <div style={{ fontSize: '0.75rem', color: iq.status === 'replied' ? '#27AE60' : '#F2994A' }}>
                      {iq.status === 'replied' ? `Ans: ${iq.answer}` : 'Pending review...'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  }

  // ─── TEACHER VIEW ──────────────────────────────────────────────────────────
  const scoreColor = (s) => s >= 65 ? '#27AE60' : s >= 50 ? '#F2994A' : '#EB5757';

  return (
    <div className="animate-fade-up" style={{ padding: 8 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ marginBottom: '0.25rem' }}>Teacher Dashboard</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>Overview of your connected students</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Teacher ID</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)', fontFamily: "'Outfit', sans-serif" }}>{user?.uniqueId}</div>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 20 }}>
        {[
          { label: t('totalStudents'), value: overview?.total || 0, iconClass: 'pink', icon: '◎' },
          { label: t('avgAttendance'), value: `${overview?.avgAttendance || 0}%`, iconClass: 'teal', icon: '📅' },
          { label: t('atRisk'), value: overview?.atRisk || 0, iconClass: 'orange', icon: '⚠️' },
          { label: t('cgpa'), value: overview?.avgCgpa || '0.00', iconClass: 'pink', icon: '🎓' },
        ].map((k, i) => (
          <div key={i} className="glass-panel stat-card">
            <div className={`stat-icon ${k.iconClass}`}>{k.icon}</div>
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-dark)', fontFamily: "'Outfit', sans-serif" }}>{k.value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
        {/* At Risk Chart */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h4 style={{ marginBottom: '1rem', color: 'var(--text-dark)' }}>At-Risk Students (Predicted &lt; 55%)</h4>
          {atRisk.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={atRisk} margin={{ top: 10, right: 10, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--primary-light)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickMargin={10} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <RTC {...TT} />
                <Bar dataKey="predictedScore" radius={[6, 6, 0, 0]} maxBarSize={40}>
                  {atRisk.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={scoreColor(entry.predictedScore)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '60px 0' }}>🎉 No students currently at risk!</div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h4 style={{ marginBottom: '0.5rem', color: 'var(--text-dark)' }}>Quick Actions</h4>
          {[
            { label: 'Add New Student', icon: '➕', to: '/students/add' },
            { label: 'Pending Connections', icon: '🔗', to: '/connect' },
            { label: 'Send Feedback', icon: '💬', to: '/feedback' },
            { label: 'Full Analytics', icon: '◈', to: '/analytics' },
          ].map((action, i) => (
            <button key={i} onClick={() => navigate(action.to)}
              style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', background: 'var(--primary-light)', border: '1px solid rgba(240,98,146,0.2)', borderRadius: 12, padding: '0.8rem 1rem', color: 'var(--text-dark)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', fontFamily: "'Outfit', sans-serif" }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(240,98,146,0.25)'; e.currentTarget.style.transform = 'translateX(4px)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'var(--primary-light)'; e.currentTarget.style.transform = 'none'; }}
            >
              <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>{action.icon}</div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{action.label}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}