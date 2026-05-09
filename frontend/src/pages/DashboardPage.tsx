import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { DashboardStats } from '../types';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, ResponsiveContainer, Legend } from 'recharts';

const STATUS_COLORS: Record<string, string> = { PENDING: '#ffc107', IN_PROGRESS: '#0dcaf0', COMPLETED: '#198754', CANCELLED: '#dc3545' };
const STATUS_LABELS: Record<string, string> = { PENDING: 'Pendente', IN_PROGRESS: 'Em Progresso', COMPLETED: 'Concluida', CANCELLED: 'Cancelada' };
const PRIORITY_COLORS: Record<string, string> = { HIGH: '#dc3545', MEDIUM: '#ffc107', LOW: '#198754' };
const PRIORITY_LABELS: Record<string, string> = { HIGH: 'Alta', MEDIUM: 'Media', LOW: 'Baixa' };
const LOG_COLORS: Record<string, string> = { INFO: '#198754', WARNING: '#ffc107', ERROR: '#dc3545' };

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    api.get('/dashboard/stats').then(res => setStats(res.data)).catch(() => {});
  }, []);

  if (!stats) {
    return (
      <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
        <Navbar />
        <div style={{ textAlign: 'center', padding: '4rem', color: '#6c757d' }}>Carregando...</div>
      </div>
    );
  }

  const pieData = [
    { name: 'Pendente', value: stats.pendingRoutines, color: STATUS_COLORS.PENDING },
    { name: 'Em Progresso', value: stats.inProgressRoutines, color: STATUS_COLORS.IN_PROGRESS },
    { name: 'Concluida', value: stats.completedRoutines, color: STATUS_COLORS.COMPLETED },
    { name: 'Cancelada', value: stats.cancelledRoutines, color: STATUS_COLORS.CANCELLED },
  ].filter(d => d.value > 0);

  const barData = Object.entries(stats.routinesByPriority).map(([key, value]) => ({
    name: PRIORITY_LABELS[key] || key,
    total: value,
    fill: PRIORITY_COLORS[key] || '#6c757d',
  }));

  const lineData = stats.routinesCompletedPerMonth.map(m => ({
    month: m.month,
    concluidas: m.count,
  }));

  const cardStyle = (bg: string) => ({
    background: bg, color: '#fff', padding: '1.25rem', borderRadius: '8px',
    flex: 1, minWidth: '140px', textAlign: 'center' as const, boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
  });

  const sectionStyle = {
    background: '#fff', borderRadius: '8px', padding: '1.25rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)', flex: 1, minWidth: '300px'
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Navbar />
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>Dashboard — {user?.companyName}</h2>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          <div style={cardStyle('#6c757d')}><h3 style={{ margin: 0 }}>{stats.totalRoutines}</h3><p style={{ margin: '0.25rem 0 0' }}>Total Rotinas</p></div>
          <div style={cardStyle('#00bcd4')}><h3 style={{ margin: 0 }}>{stats.activeUsers}</h3><p style={{ margin: '0.25rem 0 0' }}>Usuarios Ativos</p></div>
          <div style={cardStyle('#198754')}><h3 style={{ margin: 0 }}>{stats.totalProjects}</h3><p style={{ margin: '0.25rem 0 0' }}>Projetos</p></div>
          <div style={cardStyle('#dc3545')}><h3 style={{ margin: 0 }}>{stats.overdueRoutines}</h3><p style={{ margin: '0.25rem 0 0' }}>Atrasadas</p></div>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          <div style={sectionStyle}>
            <h4 style={{ marginBottom: '0.75rem' }}>Rotinas por Status</h4>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`}>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <p style={{ textAlign: 'center', color: '#6c757d' }}>Sem dados</p>}
          </div>

          <div style={sectionStyle}>
            <h4 style={{ marginBottom: '0.75rem' }}>Rotinas por Prioridade</h4>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="total" name="Total">
                  {barData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {lineData.length > 0 && (
          <div style={{ ...sectionStyle, marginBottom: '1.5rem' }}>
            <h4 style={{ marginBottom: '0.75rem' }}>Rotinas Concluidas por Mes</h4>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="concluidas" stroke="#198754" strokeWidth={2} name="Concluidas" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          {stats.topDelegatedEmployees.length > 0 && (
            <div style={sectionStyle}>
              <h4 style={{ marginBottom: '0.75rem' }}>Top Funcionarios (Delegacoes Concluidas)</h4>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
                    <th style={{ padding: '0.5rem' }}>#</th>
                    <th style={{ padding: '0.5rem' }}>Nome</th>
                    <th style={{ padding: '0.5rem' }}>Concluidas</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.topDelegatedEmployees.map((emp, i) => (
                    <tr key={i} style={{ borderTop: '1px solid #dee2e6' }}>
                      <td style={{ padding: '0.5rem' }}>{i + 1}</td>
                      <td style={{ padding: '0.5rem' }}>{emp.name}</td>
                      <td style={{ padding: '0.5rem' }}>{emp.completedCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={sectionStyle}>
            <h4 style={{ marginBottom: '0.75rem' }}>Atividade Recente</h4>
            {stats.recentActivity.length > 0 ? (
              <div style={{ maxHeight: '300px', overflow: 'auto' }}>
                {stats.recentActivity.map((log, i) => (
                  <div key={i} style={{ padding: '0.5rem', borderBottom: '1px solid #f0f0f0', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                    <span style={{ background: LOG_COLORS[log.level] || '#6c757d', color: '#fff', padding: '0.1rem 0.4rem', borderRadius: '4px', fontSize: '0.7rem', whiteSpace: 'nowrap' }}>
                      {log.level}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.85rem' }}>{log.message}</div>
                      <div style={{ fontSize: '0.75rem', color: '#6c757d' }}>{log.userName} — {new Date(log.createdAt).toLocaleString('pt-BR')}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p style={{ textAlign: 'center', color: '#6c757d' }}>Nenhuma atividade registrada.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
