// pages/StudentFeedbackPage.js — Student's Inbox for Teacher Feedback (NEW)
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { feedbackAPI } from '../services/api';
import { PageHeader, Card, PanelTitle, LoadingOverlay } from '../components/ui';
import toast from 'react-hot-toast';

export default function StudentFeedbackPage() {
  const { user } = useAuth();
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  const roleColor = 'var(--student-accent, #C8502A)';

  useEffect(() => {
    loadFeedback();
  }, []);

  const loadFeedback = async () => {
    try {
      const { data } = await feedbackAPI.getMy();
      setFeedback(data.data || []);
    } catch (e) {
      toast.error('Failed to load feedback');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await feedbackAPI.markRead(id);
      setFeedback(prev => prev.map(f => f._id === id ? { ...f, isRead: true } : f));
    } catch (e) {
      toast.error('Could not mark as read');
    }
  };

  if (loading) return <LoadingOverlay message="Loading messages..." />;

  const unreadCount = feedback.filter(f => !f.isRead).length;

  return (
    <div>
      <PageHeader
        title={<span style={{ color: roleColor }}>Feedback Inbox</span>}
        subtitle={unreadCount > 0 ? `You have ${unreadCount} unread message${unreadCount > 1 ? 's' : ''}` : 'No new messages'}
      />

      <Card>
        <PanelTitle accent={roleColor}>Messages from Teachers</PanelTitle>

        {feedback.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '40px 0', textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 8, opacity: 0.5 }}>💬</div>
            You haven't received any feedback yet.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {feedback.map(fb => (
              <div key={fb._id} style={{
                background: fb.isRead ? 'var(--bg-surface)' : 'var(--bg-elevated)',
                border: `1px solid ${fb.isRead ? 'var(--border)' : roleColor}`,
                borderRadius: 10,
                padding: '16px 20px',
                position: 'relative',
                display: 'flex',
                gap: 16,
                alignItems: 'flex-start'
              }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: `${roleColor}15`, border: `1px solid ${roleColor}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: roleColor, flexShrink: 0, fontWeight: 700, fontFamily: 'var(--font-display)' }}>
                  {fb.teacherName?.charAt(0) || 'T'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>{fb.teacherName}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{new Date(fb.sentAt).toLocaleDateString()} {new Date(fb.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                    {!fb.isRead && (
                      <button onClick={() => handleMarkRead(fb._id)} style={{ background: 'none', border: `1px solid ${roleColor}40`, color: roleColor, padding: '4px 10px', borderRadius: 6, fontSize: 11, cursor: 'pointer', fontFamily: 'var(--font-mono)' }}>
                        Mark Read
                      </button>
                    )}
                  </div>
                  <div style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.6, marginTop: 10, whiteSpace: 'pre-wrap' }}>
                    {fb.message}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
