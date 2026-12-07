// pages/StudentsPage.js — AUTUMN UI FIXED

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentsAPI } from '../services/api';
import { PageHeader, Card, RiskBadge, LoadingOverlay, Empty } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

const LEVELS = ['All', 'Primary', 'High School', 'University', 'Vocational'];

export default function StudentsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [students, setStudents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('All');

  useEffect(() => {
    studentsAPI.getAll()
      .then(({ data }) => {
        setStudents(data.data);
        setFiltered(data.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let res = students;

    if (level !== 'All') res = res.filter(s => s.level === level);

    if (search) {
      res = res.filter(s =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.studentId.toLowerCase().includes(search.toLowerCase())
      );
    }

    setFiltered(res);
  }, [search, level, students]);

  if (loading) return <LoadingOverlay message="Loading students" />;

  return (
    <div>
      <PageHeader
        title="Students"
        subtitle={`${filtered.length} of ${students.length} students`}
        action={
          user?.role !== 'student' && (
            <button
              onClick={() => navigate('/students/add')}
              style={{
                background: 'linear-gradient(135deg, #C8502A, #A03E1F)',
                border: 'none',
                color: '#fff',
                padding: '10px 18px',
                borderRadius: 10,
                cursor: 'pointer',
                fontWeight: 600
              }}
            >
              + Add Student
            </button>
          )
        }
      />

      {/* Filters */}
      <div style={s.filters}>
        <input
          style={s.search}
          placeholder="Search by name or ID..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          onFocus={e => e.target.style.borderColor = '#C8502A'}
          onBlur={e => e.target.style.borderColor = '#D9CEBB'}
        />

        <div style={s.pills}>
          {LEVELS.map(l => (
            <button
              key={l}
              style={{
                ...s.pill,
                ...(level === l ? s.pillActive : {})
              }}
              onClick={() => setLevel(l)}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <Empty message="No students match your search" />
      ) : (
        <div style={s.grid}>
          {filtered.map((st, i) => (
            <StudentCard
              key={st._id}
              student={st}
              index={i}
              onClick={() => navigate(`/students/${st._id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function StudentCard({ student: st, index: i, onClick }) {
  const pred = st.latestPrediction;
  const score = pred?.predictedFinalScore ?? st.attendance;

  const predHistory = st.predictions?.slice(-5).map(p => ({ score: p.predictedFinalScore })) || [];

  return (
    <Card onClick={onClick}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={s.avatar}>{st.name.charAt(0)}</div>
        <RiskBadge score={score} />
      </div>

      <div style={s.name}>{st.name}</div>
      <div style={s.meta}>{st.level} · {st.year}</div>

      {st.course && (
        <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
          {st.course}
        </div>
      )}

      {predHistory.length > 1 && (
        <div style={{ height: 40, marginTop: 12, marginBottom: -4 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={predHistory}>
              <Line type="monotone" dataKey="score" stroke="var(--student-accent, #C8502A)" strokeWidth={1.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div style={s.stats}>
        <div style={s.stat}>
          <div style={s.statVal}>{st.attendance}%</div>
          <div style={s.statLbl}>Attend.</div>
        </div>

        <div style={s.stat}>
           <div style={s.statVal} title="CGPA">{st.cgpa || 'N/A'}</div>
           <div style={s.statLbl}>CGPA</div>
        </div>

        <div style={s.stat}>
          <div style={{
            ...s.statVal,
            color: pred ? (pred.predictedFinalScore >= 65 ? 'var(--accent-green)' : pred.predictedFinalScore >= 50 ? 'var(--accent-orange)' : 'var(--accent-red)') : 'var(--text-muted)'
          }}>
            {pred ? pred.predictedFinalScore + '%' : 'N/A'}
          </div>
          <div style={s.statLbl}>Predicted</div>
        </div>
      </div>
    </Card>
  );
}

const s = {
  filters: {
    display: 'flex',
    gap: 16,
    marginBottom: 24,
    flexWrap: 'wrap'
  },

  search: {
    flex: 1,
    minWidth: 200,
    background: '#FAF6EF',
    border: '1.5px solid #D9CEBB',
    borderRadius: 10,
    padding: '10px 14px',
    color: '#1E1A16',
    fontSize: 13
  },

  pills: {
    display: 'flex',
    gap: 6,
    flexWrap: 'wrap'
  },

  pill: {
    background: '#FAF6EF',
    border: '1px solid #D9CEBB',
    color: '#7A6E62',
    fontSize: 11,
    padding: '6px 14px',
    borderRadius: 20,
    cursor: 'pointer'
  },

  pillActive: {
    background: '#C8502A22',
    border: '1px solid #C8502A',
    color: '#C8502A'
  },

  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: 16
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 10,
    background: '#F2E8D5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    color: '#C8502A'
  },

  name: {
    fontWeight: 700,
    fontSize: 16,
    color: '#1E1A16'
  },

  meta: {
    fontSize: 11,
    color: '#7A6E62'
  },

  stats: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 16,
    borderTop: '1px solid #D9CEBB'
  },

  stat: { textAlign: 'center' },

  statVal: {
    fontWeight: 700,
    fontSize: 16,
    color: '#1E1A16'
  },

  statLbl: {
    fontSize: 10,
    color: '#7A6E62'
  }
};