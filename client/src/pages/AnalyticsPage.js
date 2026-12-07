// pages/AnalyticsPage.js — Role-based Analytics (Fixes Student bug + Adds advanced charts)
import React, { useEffect, useState } from 'react';
import { analyticsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Card, PanelTitle, LoadingOverlay } from '../components/ui';
import {
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, RadialBarChart, RadialBar, Legend
} from 'recharts';

const TT = { 
  contentStyle: { 
    background: 'rgba(20,20,30,0.85)', 
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.1)', 
    borderRadius: 12, 
    color: '#fff', 
    fontSize: 13, 
    fontFamily: 'var(--font-mono)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    padding: '12px 16px'
  },
  itemStyle: { color: '#fff', fontWeight: 600 },
  cursor: { fill: 'rgba(255,255,255,0.05)', stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1, strokeDasharray: '4 4' }
};

export default function AnalyticsPage() {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  const roleColor = isStudent ? 'var(--student-accent, #C8502A)' : '#00e5a0';

  const [loading, setLoading] = useState(true);

  // Student state
  const [studentData, setStudentData] = useState(null);

  // Teacher state
  const [overview, setOverview] = useState(null);
  const [atRisk, setAtRisk] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [trends, setTrends] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        if (isStudent) {
          const { data } = await analyticsAPI.studentAnalytics('me');
          setStudentData(data.data);
        } else {
          const [ov, ar, att, sub, tr] = await Promise.all([
            analyticsAPI.overview(),
            analyticsAPI.atRisk(),
            analyticsAPI.attendance(),
            analyticsAPI.subjects(),
            analyticsAPI.trends()
          ]);
          setOverview(ov.data.data);
          setAtRisk(ar.data.data || []);
          setAttendance(att.data.data || []);
          setSubjects(sub.data.data || []);
          setTrends(tr.data.data || []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    if (isStudent && !user.studentDocId) {
       // Wait for Context to attach studentDocId; handled via Layout normally
    }
    load();
  }, [isStudent, user?.studentDocId]);

  if (loading) return <LoadingOverlay message="Loading advanced analytics..." />;

  const scoreColor = (s) => s >= 65 ? '#00e5ff' /* electric cyan */ : s >= 50 ? '#ffb347' /* vibrant orange */ : '#ff4757' /* neon red */;

  // ─── STUDENT VIEW ──────────────────────────────────────────────────
  if (isStudent) {
    if (!studentData) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>No analytics data available yet. Please complete a semester or wait for teacher predictions.</div>;

    const { cgpaTrend, subjectPerformance, predHistory, insights, lifestyle } = studentData;

    return (
      <div>
        <PageHeader title={<span style={{ color: roleColor }}>My Analytics</span>} subtitle="Deep dive into your performance" />

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: 20, marginBottom: 20 }}>
          {/* CGPA Trend (Line Chart) */}
          <Card>
             <PanelTitle>CGPA Timeline</PanelTitle>
             <div style={{ height: 260 }}>
               {cgpaTrend?.length > 0 ? (
                 <ResponsiveContainer width="100%" height="100%">
                   <LineChart data={cgpaTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                     <defs>
                       <linearGradient id="colorLineBg" x1="0" y1="0" x2="0" y2="1">
                         <stop offset="5%" stopColor={roleColor} stopOpacity={0.8}/>
                         <stop offset="95%" stopColor={roleColor} stopOpacity={0}/>
                       </linearGradient>
                       <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                         <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={roleColor} floodOpacity="0.4"/>
                       </filter>
                     </defs>
                     <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                     <XAxis dataKey="semester" tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                     <YAxis domain={[0, 10]} tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                     <Tooltip {...TT} />
                     <Line type="monotone" dataKey="cgpa" stroke={roleColor} strokeWidth={4} dot={{ fill: 'var(--bg-surface)', stroke: roleColor, strokeWidth: 3, r: 6 }} activeDot={{ r: 8, fill: '#fff', strokeWidth: 0 }} filter="url(#shadow)" />
                   </LineChart>
                 </ResponsiveContainer>
               ) : <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', paddingTop: 80 }}>Not enough semester data</div>}
             </div>
          </Card>

          {/* Lifestyle / Consistency Gauge */}
          <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <PanelTitle>Study Health</PanelTitle>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
               <div style={{ background: 'var(--bg-elevated)', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Consistency</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-blue)' }}>{studentData.consistencyScore}/100</div>
               </div>
               <div style={{ background: 'var(--bg-elevated)', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Avg Sleep</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{lifestyle?.sleepHours || '—'} hrs</div>
               </div>
               <div style={{ background: 'var(--bg-elevated)', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Stress Level</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: (lifestyle?.stressLevel || 0) >= 7 ? 'var(--accent-red)' : 'var(--accent-green)' }}>{lifestyle?.stressLevel || '—'}/10</div>
               </div>
            </div>
          </Card>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 20 }}>
          {/* Subject Performance (Bar Chart) */}
          <Card>
            <PanelTitle>Subject Averages</PanelTitle>
            <div style={{ height: 260 }}>
               {subjectPerformance?.length > 0 ? (
                 <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={subjectPerformance} layout="vertical" margin={{ top: 0, right: 10, left: 20, bottom: 0 }}>
                     <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" horizontal={false} />
                     <XAxis type="number" domain={[0, 100]} tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                     <YAxis dataKey="subject" type="category" tick={{ fill: 'var(--text-primary)', fontSize: 11, fontWeight: 700 }} axisLine={false} tickLine={false} />
                     <Tooltip {...TT} cursor={TT.cursor} />
                     <Bar dataKey="avg" radius={[0, 6, 6, 0]} barSize={24}>
                       {subjectPerformance.map((d, i) => <Cell key={i} fill={scoreColor(d.avg)} />)}
                     </Bar>
                   </BarChart>
                 </ResponsiveContainer>
               ) : <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', paddingTop: 80 }}>No subject data</div>}
            </div>
          </Card>

          {/* AI Risk & Trend */}
          <Card>
            <PanelTitle>Insight Radar</PanelTitle>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
               {insights?.strong?.length > 0 && (
                 <div>
                   <div style={{ fontSize: 11, color: 'var(--accent-green)', textTransform: 'uppercase', marginBottom: 8, fontWeight: 600 }}>🌟 Top Strengths</div>
                   <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                     {insights.strong.map((s, i) => <span key={i} style={{ background: 'rgba(0,229,160,0.1)', color: 'var(--accent-green)', border: '1px solid rgba(0,229,160,0.3)', padding: '4px 10px', borderRadius: 6, fontSize: 12 }}>{s.name} ({s.avg}%)</span>)}
                   </div>
                 </div>
               )}
               {insights?.weak?.length > 0 && (
                 <div>
                   <div style={{ fontSize: 11, color: 'var(--accent-red)', textTransform: 'uppercase', marginBottom: 8, fontWeight: 600 }}>⚠️ Focus Areas</div>
                   <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                     {insights.weak.map((s, i) => <span key={i} style={{ background: 'rgba(255,71,87,0.1)', color: 'var(--accent-red)', border: '1px solid rgba(255,71,87,0.3)', padding: '4px 10px', borderRadius: 6, fontSize: 12 }}>{s.name} ({s.avg}%)</span>)}
                   </div>
                 </div>
               )}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // ─── TEACHER VIEW ──────────────────────────────────────────────────
  return (
    <div>
      <PageHeader title={<span style={{ color: roleColor }}>Performance Analytics</span>} subtitle="Cohort-wide academic insights" />

      {/* Top Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16, marginBottom: 24 }}>
         {[
           { label: 'Total', value: overview?.total },
           { label: 'Avg Attendance', value: overview?.avgAttendance ? `${overview.avgAttendance}%` : '0%' },
           { label: 'Avg CGPA', value: overview?.avgCgpa || 0 },
           { label: 'At Risk', value: overview?.atRisk || 0, color: 'var(--accent-red)' },
           { label: 'On Track', value: overview?.onTrack || 0, color: 'var(--accent-green)' },
         ].map((k, i) => (
           <Card key={i} style={{ padding: '16px', textAlign: 'center' }}>
             <div style={{ fontSize: 24, fontWeight: 800, color: k.color || 'var(--text-primary)', marginBottom: 4 }}>{k.value}</div>
             <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{k.label}</div>
           </Card>
         ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: 20, marginBottom: 20 }}>
        {/* Class CGPA Trend */}
        <Card>
          <PanelTitle>Class Average CGPA Trend</PanelTitle>
          <div style={{ height: 260 }}>
            {trends?.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                     <defs>
                       <filter id="shadowRed" x="-20%" y="-20%" width="140%" height="140%">
                         <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#ff4757" floodOpacity="0.4"/>
                       </filter>
                       <filter id="shadowGreen" x="-20%" y="-20%" width="140%" height="140%">
                         <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#00e5a0" floodOpacity="0.4"/>
                       </filter>
                     </defs>
                     <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                     <XAxis dataKey="semester" tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                     <YAxis domain={[0, 10]} tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                     <Tooltip {...TT} />
                     <Line type="monotone" dataKey="avgCgpa" name="Avg CGPA" stroke="#00e5a0" strokeWidth={4} dot={{ fill: 'var(--bg-surface)', stroke: '#00e5a0', strokeWidth: 3, r: 6 }} activeDot={{ r: 8, fill: '#fff', strokeWidth: 0 }} filter="url(#shadowGreen)" />
                   </LineChart>
               </ResponsiveContainer>
            ) : <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', paddingTop: 80 }}>Not enough semester data</div>}
          </div>
        </Card>

        {/* Attendance Distribution */}
        <Card>
          <PanelTitle>Attendance Distribution</PanelTitle>
          <div style={{ height: 260 }}>
            {attendance?.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie data={attendance.filter(d => d.count > 0)} dataKey="count" nameKey="range" cx="50%" cy="50%" innerRadius={60} outerRadius={80} stroke="none" labelLine={false}
                        label={({ name, value }) => `${name} (${value})`} style={{ fontSize: 10, fill: 'var(--text-primary)' }}>
                     {attendance.map((entry, index) => {
                       const c = entry.range.includes('90') ? '#00e5ff' : entry.range.includes('75') ? '#20D68A' : entry.range.includes('60') ? '#ffb347' : '#ff4757';
                       return <Cell key={`cell-${index}`} fill={c} />;
                     })}
                   </Pie>
                   <Tooltip {...TT} cursor={TT.cursor} />
                 </PieChart>
               </ResponsiveContainer>
            ) : <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', paddingTop: 80 }}>No attendance data</div>}
          </div>
        </Card>
      </div>

      {/* Cohort Subject Averages */}
      <Card>
        <PanelTitle>Cohort Subject Performance Average</PanelTitle>
        <div style={{ height: 260 }}>
           {subjects?.length > 0 ? (
             <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={subjects} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                 <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                 <XAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 700 }} axisLine={false} tickLine={false} interval={0} />
                 <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                 <Tooltip {...TT} cursor={TT.cursor} />
                 <Bar dataKey="avgScore" name="Avg Score" radius={[6, 6, 0, 0]} barSize={36}>
                   {subjects.map((entry, index) => <Cell key={`cell-${index}`} fill={scoreColor(entry.avgScore)} />)}
                 </Bar>
               </BarChart>
             </ResponsiveContainer>
           ) : <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', paddingTop: 80 }}>No subject data</div>}
        </div>
      </Card>

    </div>
  );
}
