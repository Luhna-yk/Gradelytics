// pages/ConnectPage.js — Central hub for Teacher-Student Connections
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { connectAPI } from '../services/api';
import { PageHeader, Card, PanelTitle, LoadingOverlay } from '../components/ui';
import toast from 'react-hot-toast';

export default function ConnectPage() {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  const roleColor = isStudent ? 'var(--student-accent, #C8502A)' : '#00e5a0';

  const [loading, setLoading] = useState(true);

  // Student state
  const [teacherIdInput, setTeacherIdInput] = useState('');
  const [myConnections, setMyConnections] = useState([]);

  // Teacher state
  const [pending, setPending] = useState([]);
  const [connected, setConnected] = useState([]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (isStudent) {
        const { data } = await connectAPI.myConnections();
        setMyConnections(data.data || []);
      } else {
        const [pendRes, connRes] = await Promise.all([
          connectAPI.pending(),
          connectAPI.connected()
        ]);
        setPending(pendRes.data.data || []);
        setConnected(connRes.data.data || []);
      }
    } catch (e) {
      toast.error('Failed to load connections');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [isStudent]);

  // Student actions
  const handleSendRequest = async () => {
    if (!teacherIdInput.trim()) {
      toast.error('Enter a teacher ID');
      return;
    }
    try {
      await connectAPI.sendRequest(teacherIdInput.trim());
      toast.success('Connection request sent!');
      setTeacherIdInput('');
      loadData();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Request failed');
    }
  };

  // Teacher actions
  const handleApprove = async (studentDocId, connId) => {
    try {
      await connectAPI.approve(studentDocId, connId);
      toast.success('Connection approved!');
      loadData();
    } catch (e) {
      toast.error('Failed to approve');
    }
  };

  const handleReject = async (studentDocId, connId) => {
    try {
      await connectAPI.reject(studentDocId, connId);
      toast.success('Connection rejected');
      loadData();
    } catch (e) {
      toast.error('Failed to reject');
    }
  };

  const handleDisconnect = async (studentDocId, tId) => {
    if (!window.confirm('Are you sure you want to disconnect?')) return;
    try {
      await connectAPI.disconnect(studentDocId, tId);
      toast.success('Disconnected successfully');
      loadData();
    } catch (e) {
      toast.error('Failed to disconnect');
    }
  };

  if (loading) return <LoadingOverlay message="Loading network..." />;

  const inp = { width: '100%', maxWidth: 300, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: 14, outline: 'none' };
  const btn = { background: roleColor, color: 'var(--bg-base)', border: 'none', padding: '10px 20px', borderRadius: 8, fontFamily: 'var(--font-display)', fontWeight: 700, cursor: 'pointer' };

  return (
    <div>
      <PageHeader
        title={<span style={{ color: roleColor }}>Network & Connections</span>}
        subtitle={isStudent ? 'Connect with your teachers to share academic data' : 'Manage your student connections'}
      />

      {isStudent ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Student View: Send Request */}
          <Card>
            <PanelTitle accent={roleColor}>Connect to a Teacher</PanelTitle>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
              Ask your teacher for their Unique ID. Connecting allows them to see your academic progress and send you personalised feedback.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <input style={inp} placeholder="Teacher's Unique ID" value={teacherIdInput} onChange={e => setTeacherIdInput(e.target.value)} />
              <button style={btn} onClick={handleSendRequest}>Send Request</button>
            </div>
          </Card>

          {/* Student View: My Connections */}
          <Card>
            <PanelTitle>My Teachers</PanelTitle>
            {myConnections.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '30px 0' }}>No connections yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {myConnections.map(c => (
                  <div key={c._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-elevated)', padding: '12px 16px', borderRadius: 10, border: '1px solid var(--border)' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 14 }}>{c.teacherName}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>ID: {c.teacherUniqueId}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', padding: '4px 10px', borderRadius: 6,
                        background: c.status === 'approved' ? 'rgba(0,229,160,0.1)' : c.status === 'pending' ? 'rgba(255,165,0,0.1)' : 'rgba(255,71,87,0.1)',
                        color: c.status === 'approved' ? 'var(--accent-green)' : c.status === 'pending' ? 'var(--accent-orange)' : 'var(--accent-red)'
                      }}>
                        {c.status}
                      </span>
                      <button onClick={() => handleDisconnect(user.studentDocId, c.teacherId)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12 }}>✕</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20 }}>
          {/* Teacher View: Pending Requests */}
          <Card>
            <PanelTitle accent={roleColor}>Pending Requests ({pending.length})</PanelTitle>
            {pending.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '30px 0' }}>No pending requests.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {pending.map(p => (
                  <div key={p.connectionId} style={{ background: 'var(--bg-elevated)', padding: '14px', borderRadius: 10, border: `1px solid ${roleColor}40` }}>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 14, marginBottom: 4 }}>{p.studentName}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 12 }}>ID: {p.studentId}</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => handleApprove(p.studentDocId, p.connectionId)} style={{ flex: 1, background: `${roleColor}15`, border: `1px solid ${roleColor}50`, color: roleColor, padding: '6px', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Approve</button>
                      <button onClick={() => handleReject(p.studentDocId, p.connectionId)} style={{ flex: 1, background: 'none', border: '1px solid var(--border)', color: 'var(--text-muted)', padding: '6px', borderRadius: 6, cursor: 'pointer', fontSize: 12 }}>Reject</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Teacher View: Active Connections */}
          <Card>
            <PanelTitle>Connected Students</PanelTitle>
            {connected.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '30px 0' }}>No connected students.</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                {connected.map(c => {
                  const pred = c.predictions?.[c.predictions.length - 1];
                  return (
                    <div key={c._id} style={{ display: 'flex', flexDirection: 'column', background: 'var(--bg-surface)', padding: '16px', borderRadius: 10, border: '1px solid var(--border)', position: 'relative' }}>
                      <button onClick={() => handleDisconnect(c._id, user?.id || user?._id)} style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12 }} title="Disconnect">✕</button>
                      <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>{c.name.charAt(0)}</div>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 14 }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 12 }}>{c.studentId} · {c.level}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: 10, marginTop: 'auto' }}>
                         <div>
                           <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Attend</div>
                           <div style={{ fontWeight: 700, fontSize: 13 }}>{c.attendance}%</div>
                         </div>
                         <div style={{ textAlign: 'right' }}>
                           <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Score</div>
                           <div style={{ fontWeight: 700, fontSize: 13, color: pred ? 'var(--text-primary)' : 'var(--text-muted)' }}>{pred ? pred.predictedFinalScore + '%' : 'N/A'}</div>
                         </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
