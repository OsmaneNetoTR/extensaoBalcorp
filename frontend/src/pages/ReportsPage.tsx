import { useEffect, useState } from 'react';
import type { RoutineResponse, ProjectInfo } from '../types';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const STATUS_LABELS: Record<string, string> = { PENDING: 'Pendente', IN_PROGRESS: 'Em Progresso', COMPLETED: 'Concluida', CANCELLED: 'Cancelada' };
const PRIORITY_LABELS: Record<string, string> = { HIGH: 'Alta', MEDIUM: 'Media', LOW: 'Baixa' };

export default function ReportsPage() {
  const [routines, setRoutines] = useState<RoutineResponse[]>([]);
  const [projects, setProjects] = useState<ProjectInfo[]>([]);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [projectId, setProjectId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/projects').then(res => setProjects(res.data)).catch(() => {});
  }, []);

  const buildParams = () => {
    const params: Record<string, string> = {};
    if (status) params.status = status;
    if (priority) params.priority = priority;
    if (projectId) params.projectId = projectId;
    if (from) params.from = from;
    if (to) params.to = to;
    return params;
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports/routines', { params: buildParams() });
      setRoutines(res.data);
    } catch {
      alert('Erro ao buscar relatorio.');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const res = await api.get('/reports/routines/export', { params: buildParams(), responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'rotinas.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Erro ao exportar CSV.');
    }
  };

  const inputStyle = { padding: '0.4rem 0.6rem', borderRadius: '4px', border: '1px solid #ccc' };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Navbar />
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>Relatorios</h2>

        <div style={{ background: '#fff', padding: '1.25rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1.5rem' }}>
          <h4 style={{ marginBottom: '0.75rem' }}>Filtros</h4>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>Status</label>
              <select value={status} onChange={e => setStatus(e.target.value)} style={inputStyle}>
                <option value="">Todos</option>
                <option value="PENDING">Pendente</option>
                <option value="IN_PROGRESS">Em Progresso</option>
                <option value="COMPLETED">Concluida</option>
                <option value="CANCELLED">Cancelada</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>Prioridade</label>
              <select value={priority} onChange={e => setPriority(e.target.value)} style={inputStyle}>
                <option value="">Todas</option>
                <option value="HIGH">Alta</option>
                <option value="MEDIUM">Media</option>
                <option value="LOW">Baixa</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>Projeto</label>
              <select value={projectId} onChange={e => setProjectId(e.target.value)} style={inputStyle}>
                <option value="">Todos</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>De</label>
              <input type="date" value={from} onChange={e => setFrom(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.25rem' }}>Ate</label>
              <input type="date" value={to} onChange={e => setTo(e.target.value)} style={inputStyle} />
            </div>
            <button type="button" onClick={handleSearch} disabled={loading} style={{ padding: '0.4rem 1rem', background: '#00bcd4', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
              {loading ? 'Buscando...' : 'Buscar'}
            </button>
            {routines.length > 0 && (
              <button type="button" onClick={handleExport} style={{ padding: '0.4rem 1rem', background: '#198754', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Exportar CSV
              </button>
            )}
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid #dee2e6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 style={{ margin: 0 }}>Resultados</h4>
            <span style={{ background: '#6c757d', color: '#fff', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>{routines.length} registros</span>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
                <th style={{ padding: '0.75rem' }}>ID</th>
                <th style={{ padding: '0.75rem' }}>Nome</th>
                <th style={{ padding: '0.75rem' }}>Projeto</th>
                <th style={{ padding: '0.75rem' }}>Prioridade</th>
                <th style={{ padding: '0.75rem' }}>Status</th>
                <th style={{ padding: '0.75rem' }}>Data Limite</th>
                <th style={{ padding: '0.75rem' }}>Criado em</th>
              </tr>
            </thead>
            <tbody>
              {routines.map(r => (
                <tr key={r.id} style={{ borderTop: '1px solid #dee2e6' }}>
                  <td style={{ padding: '0.75rem' }}>{r.id}</td>
                  <td style={{ padding: '0.75rem', fontWeight: 500 }}>{r.name}</td>
                  <td style={{ padding: '0.75rem' }}>{r.projectName}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ background: r.priority === 'HIGH' ? '#dc3545' : r.priority === 'MEDIUM' ? '#ffc107' : '#198754', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>
                      {PRIORITY_LABELS[r.priority] || r.priority}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ background: r.status === 'COMPLETED' ? '#198754' : r.status === 'IN_PROGRESS' ? '#0dcaf0' : r.status === 'CANCELLED' ? '#dc3545' : '#ffc107', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>
                      {STATUS_LABELS[r.status] || r.status}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>{r.deadline ? new Date(r.deadline).toLocaleDateString('pt-BR') : '—'}</td>
                  <td style={{ padding: '0.75rem' }}>{new Date(r.createdAt).toLocaleDateString('pt-BR')}</td>
                </tr>
              ))}
              {routines.length === 0 && (
                <tr><td colSpan={7} style={{ padding: '2rem', textAlign: 'center', color: '#6c757d' }}>Use os filtros acima para buscar rotinas.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
