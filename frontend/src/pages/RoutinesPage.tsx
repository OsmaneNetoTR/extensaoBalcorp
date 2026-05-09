import { useEffect, useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import type { RoutineResponse, ProjectInfo } from '../types';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function RoutinesPage() {
  const { hasPermission } = useAuth();
  const [routines, setRoutines] = useState<RoutineResponse[]>([]);
  const [projects, setProjects] = useState<ProjectInfo[]>([]);
  const [msg, setMsg] = useState('');

  const [name, setName] = useState('');
  const [projectId, setProjectId] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [deadline, setDeadline] = useState('');
  const [recurrence, setRecurrence] = useState('');

  const load = () => {
    api.get('/routines').then(res => setRoutines(res.data)).catch(() => {});
    api.get('/projects').then(res => setProjects(res.data)).catch(() => {});
  };

  useEffect(load, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/routines', {
        name, projectId: Number(projectId), priority,
        deadline: deadline ? deadline + 'T00:00:00' : null,
        recurring: !!recurrence, recurrenceRule: recurrence || null
      });
      setMsg('Rotina criada com sucesso!');
      setName(''); setProjectId(''); setDeadline(''); setRecurrence('');
      load();
    } catch (err: any) {
      setMsg(err.response?.data?.error || 'Erro ao criar rotina.');
    }
  };

  const inputStyle = { width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' as const, marginBottom: '0.75rem' };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Navbar />
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.5rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>

        {hasPermission('CREATE_ROUTINE') && (
          <div style={{ flex: '0 0 320px', background: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginBottom: '1rem' }}>Nova Rotina</h3>
            {msg && <div style={{ padding: '0.5rem', background: msg.includes('sucesso') ? '#d1e7dd' : '#f8d7da', borderRadius: '4px', marginBottom: '0.75rem' }}>{msg}</div>}
            <form onSubmit={handleSubmit}>
              <label>Nome</label>
              <input value={name} onChange={e => setName(e.target.value)} required style={inputStyle} />
              <label>Projeto</label>
              <select value={projectId} onChange={e => setProjectId(e.target.value)} required style={inputStyle}>
                <option value="">Selecione...</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <label>Prioridade</label>
              <select value={priority} onChange={e => setPriority(e.target.value)} style={inputStyle}>
                <option value="LOW">Baixa</option>
                <option value="MEDIUM">Media</option>
                <option value="HIGH">Alta</option>
              </select>
              <label>Data Limite</label>
              <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} style={inputStyle} />
              <label>Recorrencia</label>
              <input value={recurrence} onChange={e => setRecurrence(e.target.value)} placeholder="Ex: DIARIO, SEMANAL" style={inputStyle} />
              <button type="submit" style={{ width: '100%', padding: '0.75rem', background: '#0d6efd', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Salvar Rotina
              </button>
            </form>
          </div>
        )}

        <div style={{ flex: 1, minWidth: '400px' }}>
          <div style={{ background: '#fff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
            <div style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #dee2e6' }}>
              <h3 style={{ margin: 0 }}>Rotinas</h3>
              <span style={{ background: '#6c757d', color: '#fff', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>{routines.length} total</span>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
                  <th style={{ padding: '0.75rem' }}>#</th>
                  <th style={{ padding: '0.75rem' }}>Rotina</th>
                  <th style={{ padding: '0.75rem' }}>Projeto</th>
                  <th style={{ padding: '0.75rem' }}>Criador</th>
                  <th style={{ padding: '0.75rem' }}>Prioridade</th>
                  <th style={{ padding: '0.75rem' }}>Status</th>
                  <th style={{ padding: '0.75rem' }}>Tags</th>
                </tr>
              </thead>
              <tbody>
                {routines.map(r => (
                  <tr key={r.id} style={{ borderTop: '1px solid #dee2e6' }}>
                    <td style={{ padding: '0.75rem' }}>{r.id}</td>
                    <td style={{ padding: '0.75rem', fontWeight: 500 }}>{r.name}</td>
                    <td style={{ padding: '0.75rem' }}>{r.projectName}</td>
                    <td style={{ padding: '0.75rem' }}>{r.creatorName}</td>
                    <td style={{ padding: '0.75rem' }}><Badge value={r.priority} type="priority" /></td>
                    <td style={{ padding: '0.75rem' }}><Badge value={r.status} type="status" /></td>
                    <td style={{ padding: '0.75rem' }}>{r.tags.join(', ') || '-'}</td>
                  </tr>
                ))}
                {routines.length === 0 && (
                  <tr><td colSpan={7} style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>Nenhuma rotina.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function Badge({ value, type }: { value: string; type: 'priority' | 'status' }) {
  const colors: Record<string, string> = type === 'priority'
    ? { HIGH: '#dc3545', MEDIUM: '#ffc107', LOW: '#198754' }
    : { PENDING: '#ffc107', IN_PROGRESS: '#0dcaf0', COMPLETED: '#198754', CANCELLED: '#dc3545' };
  const labels: Record<string, string> = type === 'priority'
    ? { HIGH: 'Alta', MEDIUM: 'Media', LOW: 'Baixa' }
    : { PENDING: 'Pendente', IN_PROGRESS: 'Em Progresso', COMPLETED: 'Concluida', CANCELLED: 'Cancelada' };
  return (
    <span style={{ background: colors[value] || '#6c757d', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>
      {labels[value] || value}
    </span>
  );
}
