import { useState, useEffect, FormEvent } from 'react';
import type { RoutineResponse, ProjectInfo } from '../types';
import api from '../api/axios';

interface Props {
  routine: RoutineResponse;
  onClose: () => void;
  onSaved: () => void;
}

export default function EditRoutineModal({ routine, onClose, onSaved }: Props) {
  const [name, setName] = useState(routine.name);
  const [projectId, setProjectId] = useState(String(routine.projectId));
  const [priority, setPriority] = useState(routine.priority);
  const [deadline, setDeadline] = useState(routine.deadline ? routine.deadline.split('T')[0] : '');
  const [recurrence, setRecurrence] = useState(routine.recurrenceRule || '');
  const [projects, setProjects] = useState<ProjectInfo[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/projects').then(res => setProjects(res.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.put(`/routines/${routine.id}`, {
        name, projectId: Number(projectId), priority,
        deadline: deadline ? deadline + 'T00:00:00' : null,
        recurring: !!recurrence, recurrenceRule: recurrence || null
      });
      onSaved();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao salvar.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' as const, marginBottom: '0.75rem' };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={onClose}>
      <div style={{ background: '#fff', borderRadius: '8px', padding: '1.5rem', width: '420px', maxHeight: '90vh', overflow: 'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0 }}>Editar Rotina</h3>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>X</button>
        </div>

        {error && <div style={{ padding: '0.5rem', background: '#f8d7da', borderRadius: '4px', marginBottom: '0.75rem', color: '#842029' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>Nome</label>
          <input value={name} onChange={e => setName(e.target.value)} required style={inputStyle} />
          <label>Projeto</label>
          <select value={projectId} onChange={e => setProjectId(e.target.value)} required style={inputStyle}>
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
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '0.6rem', background: '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancelar</button>
            <button type="submit" disabled={loading} style={{ flex: 1, padding: '0.6rem', background: '#00bcd4', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
