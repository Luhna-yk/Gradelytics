import React, { useEffect, useState } from 'react';
import { adminAPI } from '../services/api';
import { PageHeader, Card, PanelTitle, LoadingOverlay } from '../components/ui';
import toast from 'react-hot-toast';

// ✅ Autumn Role Colors
const ROLE_COLOR = {
  student: '#C8502A',
  teacher: '#3A5C3B',
  admin: '#A03E1F'
};

const ROLE_ICON = {
  student: '◎',
  teacher: '◈',
  admin: '⬡'
};

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [inquiries, setInquiries] = useState([]);
  const [replyText, setReplyText] = useState({}); // { inquiryId: text }
  const [replying, setReplying] = useState(null); // inquiryId being submitted

  const loadData = async () => {
    try {
      const [{ data: s }, { data: u }, { data: i }] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getUsers(),
        adminAPI.getInquiries(),
      ]);
      setStats(s.data);
      setUsers(u.data);
      setInquiries(i.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleSearch = async () => {
    const { data } = await adminAPI.getUsers({
      role: filter === 'all' ? undefined : filter,
      search
    });
    setUsers(data.data);
  };

  const handleDelete = async (userId, userName) => {
    if (!window.confirm(`Delete user "${userName}"?`)) return;
    setDeleting(userId);
    try {
      await adminAPI.deleteUser(userId);
      setUsers(u => u.filter(x => x._id !== userId));
      toast.success('User deleted');
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleting(null);
    }
  };

  const handleReplyInquiry = async (sid, iid) => {
    const text = replyText[iid];
    if (!text?.trim()) return;
    setReplying(iid);
    try {
      await adminAPI.replyInquiry(sid, iid, text.trim());
      toast.success('Reply sent!');
      setInquiries(prev => prev.map(inq =>
        inq._id === iid ? { ...inq, status: 'replied', answer: text, repliedAt: new Date() } : inq
      ));
    } catch {
      toast.error('Failed to send reply');
    } finally {
      setReplying(null);
    }
  };

  if (loading) return <LoadingOverlay message="Loading admin panel" />;

  const inp = {
    background: '#FAF6EF',
    border: '1.5px solid #D9CEBB',
    borderRadius: 8,
    padding: '9px 14px',
    color: '#1E1A16',
    fontSize: 13
  };

  return (
    <div>

      <PageHeader
        title="Admin Panel"
        subtitle="System overview and user management"
      />

      {/* STATS */}
      {stats && (
        <div style={s.stats}>
          {[
            { label: 'Users', value: stats.totalUsers, color: '#A03E1F' },
            { label: 'Students', value: stats.totalStudents, color: '#C8502A' },
            { label: 'Teachers', value: stats.totalTeachers, color: '#3A5C3B' },
            { label: 'Predictions', value: stats.predictionCount, color: '#E9C46A' },
          ].map((k, i) => (
            <Card key={i}>
              <div style={{ fontSize: 28, fontWeight: 800, color: k.color }}>{k.value}</div>
              <div style={{ fontSize: 11, color: '#7A6E62' }}>{k.label}</div>
            </Card>
          ))}
        </div>
      )}

      {/* USERS */}
      <Card>

        <div style={s.top}>
          <PanelTitle>All Users</PanelTitle>

          <div style={s.filters}>
            <input
              style={{ ...inp, width: 200 }}
              placeholder="Search..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <select
              style={{ ...inp, width: 140 }}
              value={filter}
              onChange={e => setFilter(e.target.value)}
            >
              <option value="all">All</option>
              <option value="student">Students</option>
              <option value="teacher">Teachers</option>
              <option value="admin">Admins</option>
            </select>

            <button
              onClick={handleSearch}
              style={s.searchBtn}
            >
              Search
            </button>
          </div>
        </div>

        {/* TABLE */}
        <table style={s.table}>
          <thead>
            <tr>
              {['User', 'Email', 'ID', 'Role', 'Date', 'Actions'].map(h => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {users.map(u => (
              <tr key={u._id}>

                <td>
                  <div style={s.userCell}>
                    <div style={{
                      ...s.avatar,
                      background: `${ROLE_COLOR[u.role]}22`,
                      color: ROLE_COLOR[u.role]
                    }}>
                      {u.name?.charAt(0)}
                    </div>
                    {u.name}
                  </div>
                </td>

                <td>{u.email}</td>

                <td>
                  <span style={{
                    color: ROLE_COLOR[u.role],
                    fontSize: 12
                  }}>
                    {u.uniqueId || '—'}
                  </span>
                </td>

                <td>
                  <span style={{
                    color: ROLE_COLOR[u.role],
                    fontSize: 12
                  }}>
                    {ROLE_ICON[u.role]} {u.role}
                  </span>
                </td>

                <td style={{ fontSize: 11 }}>
                  {new Date(u.createdAt).toLocaleDateString()}
                </td>

                <td>
                  <button
                    onClick={() => handleDelete(u._id, u.name)}
                    style={s.deleteBtn}
                  >
                    {deleting === u._id ? '...' : 'Delete'}
                  </button>
                </td>

              </tr>
            ))}
          </tbody>
        </table>

      </Card>

      {/* STUDENT INQUIRIES (Support) */}
      <h2 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.5rem', marginTop: 40, marginBottom: 20, color: '#A03E1F' }}>
        Student Inquiries & Support Q&A
      </h2>

      {inquiries.length === 0 ? (
        <Card><div style={{ textAlign: 'center', padding: 40, color: '#7A6E62' }}>No inquiries found.</div></Card>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: 20 }}>
          {inquiries.map((iq) => (
            <Card key={iq._id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15, color: '#1E1A16' }}>{iq.studentName}</div>
                  <div style={{ fontSize: 11, color: '#C8502A', fontWeight: 700 }}>{iq.studentId}</div>
                </div>
                <div style={{
                  padding: '4px 10px', borderRadius: 20, fontSize: 10, fontWeight: 800, textTransform: 'uppercase',
                  background: iq.status === 'replied' ? '#E8F5E9' : '#FFF4E5',
                  color: iq.status === 'replied' ? '#2E7D32' : '#EF6C00'
                }}>
                  {iq.status}
                </div>
              </div>

              <div style={{ background: '#FAF6EF', padding: 15, borderRadius: 10, border: '1px solid #D9CEBB', marginBottom: 15 }}>
                <div style={{ fontSize: 10, textTransform: 'uppercase', color: '#7A6E62', marginBottom: 5 }}>Question:</div>
                <div style={{ fontSize: 13, color: '#1E1A16', fontWeight: 600 }}>{iq.question}</div>
              </div>

              {iq.status === 'replied' ? (
                <div style={{ background: '#E8F5E9', padding: 15, borderRadius: 10, border: '1px solid #C8E6C9' }}>
                  <div style={{ fontSize: 10, textTransform: 'uppercase', color: '#2E7D32', marginBottom: 5 }}>Response:</div>
                  <div style={{ fontSize: 13, color: '#1B5E20' }}>{iq.answer}</div>
                  <div style={{ fontSize: 9, color: '#4CAF50', marginTop: 10 }}>Replied on: {new Date(iq.repliedAt).toLocaleString()}</div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <textarea
                    style={{ ...inp, minHeight: 80, width: '100%', border: '1px solid #C8502A22' }}
                    placeholder="Type your reply here..."
                    value={replyText[iq._id] || ''}
                    onChange={e => setReplyText({ ...replyText, [iq._id]: e.target.value })}
                  />
                  <button
                    style={{ ...s.searchBtn, width: '100%', background: '#C8502A', color: '#fff' }}
                    onClick={() => handleReplyInquiry(iq.studentDocId, iq._id)}
                    disabled={replying === iq._id}
                  >
                    {replying === iq._id ? 'Sending...' : 'Send Reply →'}
                  </button>
                </div>
              )}

              <div style={{ fontSize: 10, color: '#7A6E62', marginTop: 15, textAlign: 'right' }}>
                Asked on: {new Date(iq.createdAt).toLocaleString()}
              </div>
            </Card>
          ))}
        </div>
      )}

    </div>
  );
}

const s = {
  stats: {
    display: 'flex',
    gap: 12,
    marginBottom: 20
  },

  top: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: 16,
    flexWrap: 'wrap'
  },

  filters: {
    display: 'flex',
    gap: 8
  },

  searchBtn: {
    background: '#FAF6EF',
    border: '1px solid #C8502A',
    color: '#C8502A',
    padding: '8px 16px',
    borderRadius: 8,
    cursor: 'pointer'
  },

  table: {
    width: '100%',
    borderCollapse: 'collapse'
  },

  userCell: {
    display: 'flex',
    alignItems: 'center',
    gap: 10
  },

  avatar: {
    width: 32,
    height: 32,
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },

  deleteBtn: {
    background: '#FDECEA',
    border: '1px solid #A03E1F',
    color: '#A03E1F',
    padding: '6px 12px',
    borderRadius: 6,
    cursor: 'pointer'
  }
};