// pages/FeedbackPage.js — Teacher Feedback / Tips Module (NEW)
// Feature: Teachers select a student and send personalised feedback directly
// to the student's dashboard under the "Teacher Feedback" panel.
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { studentsAPI, feedbackAPI } from '../services/api';
import { PageHeader, Card, PanelTitle, LoadingOverlay } from '../components/ui';
import toast from 'react-hot-toast';

const QUICK_TIPS = [
  'Great improvement this semester — keep it up!',
  'Please focus on improving your attendance to at least 85%.',
  'Your assignment scores are excellent. Keep that consistency in exams.',
  'Consider attending extra tutoring sessions for better exam preparation.',
  'Your study hours look low — try to commit to at least 4 focused hours daily.',
  'Excellent CGPA! You are on track for outstanding results.',
  'You missed several classes this month. Please catch up on the missed content.',
];

export default function FeedbackPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sent, setSent] = useState([]);   // sent feedback log
  const [loadingSent, setLoadingSent] = useState(true);
  const [filter, setFilter] = useState('');

  const roleColor = user?.role === 'admin' ? '#bf7fff' : '#00e5a0';

  useEffect(() => {
    studentsAPI.getAll()
      .then(({ data }) => setStudents(data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));

    feedbackAPI.getByTeacher()
      .then(({ data }) => setSent(data.data || []))
      .catch(console.error)
      .finally(() => setLoadingSent(false));
  }, []);

  const handleSend = async () => {
    if (!selected) { toast.error('Select a student first'); return; }
    if (!message.trim()) { toast.error('Write a message first'); return; }
    setSending(true);
    try {
      await feedbackAPI.send({ studentId: selected._id, message: message.trim() });
      toast.success(`Feedback sent to ${selected.name}!`);
      setMessage('');
      // Refresh sent log
      const { data } = await feedbackAPI.getByTeacher();
      setSent(data.data || []);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to send feedback');
    } finally {
      setSending(false);
    }
  };

  const filtered = filter
    ? students.filter(s => s.name.toLowerCase().includes(filter.toLowerCase()) || s.studentId?.toLowerCase().includes(filter.toLowerCase()))
    : students;

  const inp = { width: '100%', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: 13, outline: 'none' };

  if (loading) return <LoadingOverlay message="Loading students" />;

  return (
    <div>
      <PageHeader
        title="Feedback & Tips"
        subtitle="Send personalised performance feedback directly to a student's dashboard"
      />

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 20, alignItems: 'start' }}>

        {/* ── Student selector panel ── */}
        <Card style={{ position: 'sticky', top: 20 }}>
          <PanelTitle accent={roleColor}>Select Student</PanelTitle>

          <input
            style={{ ...inp, marginBottom: 12 }}
            placeholder="Search by name or ID…"
            value={filter}
            onChange={e => setFilter(e.target.value)}
          />

          {filtered.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '20px 0', textAlign: 'center' }}>
              {students.length === 0 ? 'No students added yet.' : 'No match found.'}
            </div>
          ) : (
            <div style={{ maxHeight: 420, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
              {filtered.map(st => {
                const isSelected = selected?._id === st._id;
                return (
                  <button
                    key={st._id}
                    onClick={() => setSelected(st)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
                      borderRadius: 8, border: `1px solid ${isSelected ? roleColor + '60' : 'transparent'}`,
                      background: isSelected ? `${roleColor}12` : 'none',
                      cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s',
                    }}
                    onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'var(--bg-elevated)'; }}
                    onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'none'; }}
                  >
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: isSelected ? `${roleColor}20` : 'var(--bg-elevated)', border: `1px solid ${isSelected ? roleColor + '40' : 'var(--border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: isSelected ? roleColor : 'var(--text-muted)', flexShrink: 0 }}>
                      {st.name.charAt(0)}
                    </div>
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 13, color: isSelected ? roleColor : 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{st.name}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {st.studentId} · {st.level}
                        <span style={{ marginLeft: 6, opacity: 0.6 }}>| {st.createdBy === user?._id ? 'Added manually' : 'Connected account'}</span>
                      </div>
                    </div>
                    {isSelected && <span style={{ color: roleColor, fontSize: 14, flexShrink: 0 }}>✓</span>}
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {/* ── Compose panel ── */}
        <div>
          <Card style={{ marginBottom: 20 }}>
            <PanelTitle accent={roleColor}>
              {selected ? `Compose feedback for ${selected.name}` : 'Compose Feedback'}
            </PanelTitle>

            {/* Selected student info bar */}
            {selected && (
              <div style={{ background: `${roleColor}0d`, border: `1px solid ${roleColor}30`, borderRadius: 10, padding: '12px 16px', marginBottom: 16, display: 'flex', gap: 16, alignItems: 'center' }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: `${roleColor}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, color: roleColor }}>
                  {selected.name.charAt(0)}
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>{selected.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {selected.studentId} · {selected.level} · Attendance {selected.attendance}%
                  </div>
                </div>
                <button onClick={() => setSelected(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 16 }}>✕</button>
              </div>
            )}

            {!selected && (
              <div style={{ background: 'var(--bg-elevated)', border: '1px dashed var(--border)', borderRadius: 10, padding: '24px', textAlign: 'center', marginBottom: 16 }}>
                <div style={{ fontSize: 24, marginBottom: 8, opacity: 0.4 }}>◎</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Select a student from the list on the left</div>
              </div>
            )}

            {/* Quick tip suggestions */}
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Quick Tips</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {QUICK_TIPS.map((tip, i) => (
                  <button
                    key={i}
                    onClick={() => setMessage(tip)}
                    style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6, padding: '5px 10px', fontSize: 11, color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'var(--font-mono)', transition: 'all 0.15s', textAlign: 'left' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = `${roleColor}50`; e.currentTarget.style.color = roleColor; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
                  >
                    {tip.length > 48 ? tip.slice(0, 48) + '…' : tip}
                  </button>
                ))}
              </div>
            </div>

            {/* Message textarea */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Message</div>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Write personalised feedback or a study tip for this student…"
                rows={5}
                style={{ ...inp, resize: 'vertical', lineHeight: 1.6 }}
              />
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'right', marginTop: 4 }}>{message.length} characters</div>
            </div>

            <button
              onClick={handleSend}
              disabled={sending || !selected || !message.trim()}
              style={{
                background: (!selected || !message.trim()) ? 'var(--bg-elevated)' : `linear-gradient(135deg, ${roleColor}22, ${roleColor}0d)`,
                border: `1px solid ${(!selected || !message.trim()) ? 'var(--border)' : roleColor + '50'}`,
                color: (!selected || !message.trim()) ? 'var(--text-muted)' : roleColor,
                fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14,
                padding: '12px 28px', borderRadius: 10, cursor: (!selected || !message.trim() || sending) ? 'not-allowed' : 'pointer',
                opacity: sending ? 0.7 : 1, transition: 'all 0.2s',
              }}
            >
              {sending ? '⏳ Sending…' : '📨 Send Feedback'}
            </button>
          </Card>

          {/* Sent feedback log */}
          <Card>
            <PanelTitle accent="var(--text-muted)">Sent Feedback Log</PanelTitle>
            {loadingSent ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading…</div>
            ) : sent.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '20px 0', textAlign: 'center' }}>No feedback sent yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {sent.map((fb, i) => (
                  <div key={i} style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: `${roleColor}15`, border: `1px solid ${roleColor}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: roleColor, flexShrink: 0 }}>
                      {fb.studentName?.charAt(0) || '?'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>To: {fb.studentName}</span>
                        <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{new Date(fb.sentAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{fb.message}</div>
                      <div style={{ marginTop: 6 }}>
                        <span style={{ fontSize: 9, background: fb.isRead ? 'rgba(0,229,160,0.1)' : 'rgba(255,165,0,0.1)', color: fb.isRead ? 'var(--accent-green)' : 'var(--accent-orange)', border: `1px solid ${fb.isRead ? 'rgba(0,229,160,0.3)' : 'rgba(255,165,0,0.3)'}`, borderRadius: 4, padding: '2px 8px', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em' }}>
                          {fb.isRead ? '✓ READ' : '⏳ UNREAD'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
