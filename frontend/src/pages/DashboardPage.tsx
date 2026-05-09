import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { RoutineResponse } from '../types';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function DashboardPage() {
  const { user } = useAuth();
  const [routines, setRoutines] = useState<RoutineResponse[]>([]);

  useEffect(() => {
    api.get('/routines').then(res => setRoutines(res.data)).catch(() => {});
  }, []);

  const total = routines.length;
  const pending = routines.filter(r => r.status === 'PENDING').length;
  const inProgress = routines.filter(r => r.status === 'IN_PROGRESS').length;
  const completed = routines.filter(r => r.status === 'COMPLETED').length;

  const cardStyle = (bg: string) => ({
    background: bg, color: '#fff', padding: '1.5rem', borderRadius: '8px',
    flex: 1, minWidth: '150px', textAlign: 'center' as const
  });

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Navbar />
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.5rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>Dashboard - {user?.companyName}</h2>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
          <div style={cardStyle('#6c757d')}><h3>{total}</h3><p>Total de Rotinas</p></div>
          <div style={cardStyle('#ffc107')}><h3>{pending}</h3><p>Pendentes</p></div>
          <div style={cardStyle('#0dcaf0')}><h3>{inProgress}</h3><p>Em Progresso</p></div>
          <div style={cardStyle('#198754')}><h3>{completed}</h3><p>Concluidas</p></div>
        </div>

        <h3>Rotinas Recentes</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: '8px', overflow: 'hidden' }}>
          <thead>
            <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
              <th style={{ padding: '0.75rem' }}>#</th>
              <th style={{ padding: '0.75rem' }}>Rotina</th>
              <th style={{ padding: '0.75rem' }}>Projeto</th>
              <th style={{ padding: '0.75rem' }}>Prioridade</th>
              <th style={{ padding: '0.75rem' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {routines.slice(0, 5).map(r => (
              <tr key={r.id} style={{ borderTop: '1px solid #dee2e6' }}>
                <td style={{ padding: '0.75rem' }}>{r.id}</td>
                <td style={{ padding: '0.75rem' }}>{r.name}</td>
                <td style={{ padding: '0.75rem' }}>{r.projectName}</td>
                <td style={{ padding: '0.75rem' }}>
                  <PriorityBadge priority={r.priority} />
                </td>
                <td style={{ padding: '0.75rem' }}>
                  <StatusBadge status={r.status} />
                </td>
              </tr>
            ))}
            {routines.length === 0 && (
              <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>Nenhuma rotina encontrada.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const colors: Record<string, string> = { HIGH: '#dc3545', MEDIUM: '#ffc107', LOW: '#198754' };
  const labels: Record<string, string> = { HIGH: 'Alta', MEDIUM: 'Media', LOW: 'Baixa' };
  return (
    <span style={{ background: colors[priority] || '#6c757d', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>
      {labels[priority] || priority}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = { PENDING: '#ffc107', IN_PROGRESS: '#0dcaf0', COMPLETED: '#198754', CANCELLED: '#dc3545' };
  const labels: Record<string, string> = { PENDING: 'Pendente', IN_PROGRESS: 'Em Progresso', COMPLETED: 'Concluida', CANCELLED: 'Cancelada' };
  return (
    <span style={{ background: colors[status] || '#6c757d', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>
      {labels[status] || status}
    </span>
  );
}
