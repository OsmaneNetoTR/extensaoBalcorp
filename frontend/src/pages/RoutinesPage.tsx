import { useEffect, useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import type { RoutineResponse, ProjectInfo } from '../types';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import EditRoutineModal from '../components/EditRoutineModal';

export default function RoutinesPage() {
  const { hasPermission } = useAuth();
  const [routines, setRoutines] = useState<RoutineResponse[]>([]);
  const [projects, setProjects] = useState<ProjectInfo[]>([]);
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterPriority, setFilterPriority] = useState('ALL');
  const [editingRoutine, setEditingRoutine] = useState<RoutineResponse | null>(null);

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

  const handleDelete = async (r: RoutineResponse) => {
    if (!confirm(`Excluir rotina "${r.name}"?`)) return;
    try {
      await api.delete(`/routines/${r.id}`);
      load();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erro ao excluir.');
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await api.patch(`/routines/${id}/status`, { status });
      load();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erro ao alterar status.');
    }
  };

  const filtered = routines.filter(r => {
    const matchSearch = search === '' || r.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'ALL' || r.status === filterStatus;
    const matchPriority = filterPriority === 'ALL' || r.priority === filterPriority;
    return matchSearch && matchStatus && matchPriority;
  });

  const inputStyle = { width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' as const, marginBottom: '0.75rem' };
  const btnStyle = (bg: string) => ({ padding: '0.25rem 0.5rem', background: bg, color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem' });

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Navbar />
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>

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
              <button type="submit" style={{ width: '100%', padding: '0.75rem', background: '#00bcd4', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Salvar Rotina
              </button>
            </form>
          </div>
        )}

        <div style={{ flex: 1, minWidth: '500px' }}>
          <div style={{ background: '#fff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid #dee2e6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h3 style={{ margin: 0 }}>Rotinas</h3>
                <span style={{ background: '#6c757d', color: '#fff', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>{filtered.length} total</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome..." style={{ flex: 1, minWidth: '150px', padding: '0.4rem 0.6rem', borderRadius: '4px', border: '1px solid #ccc' }} />
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} aria-label="Filtrar por status" style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid #ccc' }}>
                  <option value="ALL">Status: Todos</option>
                  <option value="PENDING">Pendente</option>
                  <option value="IN_PROGRESS">Em Progresso</option>
                  <option value="COMPLETED">Concluida</option>
                  <option value="CANCELLED">Cancelada</option>
                </select>
                <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} aria-label="Filtrar por prioridade" style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid #ccc' }}>
                  <option value="ALL">Prioridade: Todas</option>
                  <option value="HIGH">Alta</option>
                  <option value="MEDIUM">Media</option>
                  <option value="LOW">Baixa</option>
                </select>
              </div>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
                  <th style={{ padding: '0.75rem' }}>Rotina</th>
                  <th style={{ padding: '0.75rem' }}>Projeto</th>
                  <th style={{ padding: '0.75rem' }}>Prioridade</th>
                  <th style={{ padding: '0.75rem' }}>Status</th>
                  <th style={{ padding: '0.75rem' }}>Acoes</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id} style={{ borderTop: '1px solid #dee2e6' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 500 }}>{r.name}</td>
                    <td style={{ padding: '0.75rem' }}>{r.projectName}</td>
                    <td style={{ padding: '0.75rem' }}><Badge value={r.priority} type="priority" /></td>
                    <td style={{ padding: '0.75rem' }}>
                      {hasPermission('CREATE_ROUTINE') ? (
                        <select value={r.status} onChange={e => handleStatusChange(r.id, e.target.value)} aria-label="Alterar status" style={{ padding: '0.2rem', borderRadius: '4px', border: '1px solid #ccc', fontSize: '0.8rem' }}>
                          <option value="PENDING">Pendente</option>
                          <option value="IN_PROGRESS">Em Progresso</option>
                          <option value="COMPLETED">Concluida</option>
                          <option value="CANCELLED">Cancelada</option>
                        </select>
                      ) : <Badge value={r.status} type="status" />}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <div style={{ display: 'flex', gap: '0.3rem' }}>
                        {hasPermission('CREATE_ROUTINE') && (
                          <>
                            <button type="button" onClick={() => setEditingRoutine(r)} style={btnStyle('#00bcd4')}>Editar</button>
                            <button type="button" onClick={() => handleDelete(r)} style={btnStyle('#dc3545')}>Excluir</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#6c757d' }}>Nenhuma rotina encontrada.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {editingRoutine && (
        <EditRoutineModal routine={editingRoutine} onClose={() => setEditingRoutine(null)} onSaved={() => { setEditingRoutine(null); load(); }} />
      )}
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
    <span style={{ background: colors[value] || '#6c757d', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
      {labels[value] || value}
    </span>
  );
}
