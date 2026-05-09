import { useEffect, useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Navbar from '../components/Navbar';

interface ProjectItem {
  id: number;
  name: string;
  creatorName: string;
  routineCount: number;
  createdAt: string;
}

export default function ProjectsPage() {
  const { hasPermission } = useAuth();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');

  const load = () => {
    api.get('/projects').then(res => setProjects(res.data)).catch(() => {});
  };

  useEffect(load, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/projects', { name });
      setMsg('Projeto criado com sucesso!');
      setName('');
      load();
    } catch (err: any) {
      setMsg(err.response?.data?.error || 'Erro ao criar projeto.');
    }
  };

  const handleEdit = async (id: number) => {
    try {
      await api.put(`/projects/${id}`, { name: editName });
      setEditId(null);
      load();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erro ao editar projeto.');
    }
  };

  const handleDelete = async (id: number, projectName: string) => {
    if (!confirm(`Excluir projeto "${projectName}"?`)) return;
    try {
      await api.delete(`/projects/${id}`);
      load();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erro ao excluir projeto.');
    }
  };

  const inputStyle = { width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' as const, marginBottom: '0.75rem' };
  const btnStyle = (bg: string) => ({ padding: '0.25rem 0.5rem', background: bg, color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem' });

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Navbar />
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.5rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>

        {hasPermission('MANAGE_PROJECTS') && (
          <div style={{ flex: '0 0 320px', background: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginBottom: '1rem' }}>Novo Projeto</h3>
            {msg && <div style={{ padding: '0.5rem', background: msg.includes('sucesso') ? '#d1e7dd' : '#f8d7da', borderRadius: '4px', marginBottom: '0.75rem' }}>{msg}</div>}
            <form onSubmit={handleCreate}>
              <label>Nome do Projeto</label>
              <input value={name} onChange={e => setName(e.target.value)} required placeholder="Ex: Auditoria Fiscal" style={inputStyle} />
              <button type="submit" style={{ width: '100%', padding: '0.75rem', background: '#0d6efd', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Criar Projeto
              </button>
            </form>
          </div>
        )}

        <div style={{ flex: 1, minWidth: '400px' }}>
          <div style={{ background: '#fff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
            <div style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #dee2e6' }}>
              <h3 style={{ margin: 0 }}>Projetos</h3>
              <span style={{ background: '#6c757d', color: '#fff', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>{projects.length} total</span>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
                  <th style={{ padding: '0.75rem' }}>Nome</th>
                  <th style={{ padding: '0.75rem' }}>Criador</th>
                  <th style={{ padding: '0.75rem' }}>Rotinas</th>
                  <th style={{ padding: '0.75rem' }}>Criado em</th>
                  {hasPermission('MANAGE_PROJECTS') && <th style={{ padding: '0.75rem' }}>Acoes</th>}
                </tr>
              </thead>
              <tbody>
                {projects.map(p => (
                  <tr key={p.id} style={{ borderTop: '1px solid #dee2e6' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 500 }}>
                      {editId === p.id ? (
                        <input value={editName} onChange={e => setEditName(e.target.value)} style={{ padding: '0.3rem', borderRadius: '4px', border: '1px solid #ccc' }} />
                      ) : p.name}
                    </td>
                    <td style={{ padding: '0.75rem' }}>{p.creatorName}</td>
                    <td style={{ padding: '0.75rem' }}>{p.routineCount}</td>
                    <td style={{ padding: '0.75rem' }}>{new Date(p.createdAt).toLocaleDateString('pt-BR')}</td>
                    {hasPermission('MANAGE_PROJECTS') && (
                      <td style={{ padding: '0.75rem' }}>
                        <div style={{ display: 'flex', gap: '0.3rem' }}>
                          {editId === p.id ? (
                            <>
                              <button type="button" onClick={() => handleEdit(p.id)} style={btnStyle('#198754')}>Salvar</button>
                              <button type="button" onClick={() => setEditId(null)} style={btnStyle('#6c757d')}>Cancelar</button>
                            </>
                          ) : (
                            <>
                              <button type="button" onClick={() => { setEditId(p.id); setEditName(p.name); }} style={btnStyle('#0d6efd')}>Editar</button>
                              <button type="button" onClick={() => handleDelete(p.id, p.name)} style={btnStyle('#dc3545')}>Excluir</button>
                            </>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
                {projects.length === 0 && (
                  <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#6c757d' }}>Nenhum projeto.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
