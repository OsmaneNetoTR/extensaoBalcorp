import { useEffect, useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import type { UserResponse } from '../types';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import EditUserModal from '../components/EditUserModal';
import PermissionsModal from '../components/PermissionsModal';

export default function UsersPage() {
  const { user, hasPermission } = useAuth();
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [editingUser, setEditingUser] = useState<UserResponse | null>(null);
  const [permUser, setPermUser] = useState<UserResponse | null>(null);

  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [level, setLevel] = useState('EMPLOYEE');

  const load = () => {
    api.get('/users').then(res => setUsers(res.data)).catch(() => {});
  };

  useEffect(load, []);

  const formatCpf = (value: string) => {
    const nums = value.replace(/\D/g, '').slice(0, 11);
    return nums.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/users', { name, cpf: cpf.replace(/\D/g, ''), email, password, level });
      setMsg('Usuario cadastrado com sucesso!');
      setName(''); setCpf(''); setEmail(''); setPassword(''); setLevel('EMPLOYEE');
      load();
    } catch (err: any) {
      setMsg(err.response?.data?.error || 'Erro ao cadastrar.');
    }
  };

  const toggleStatus = async (u: UserResponse) => {
    const newStatus = u.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    try {
      await api.patch(`/users/${u.id}/status`, { status: newStatus });
      load();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erro ao alterar status.');
    }
  };

  const filtered = users.filter(u => {
    const matchSearch = search === '' || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'ALL' || u.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const inputStyle = { width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' as const, marginBottom: '0.75rem' };
  const levelColors: Record<string, string> = { MASTER: '#dc3545', ADMIN: '#ffc107', EMPLOYEE: '#00bcd4' };
  const statusColors: Record<string, string> = { ACTIVE: '#198754', INACTIVE: '#6c757d', BLOCKED: '#dc3545' };
  const btnStyle = (bg: string) => ({ padding: '0.25rem 0.5rem', background: bg, color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem' });

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Navbar />
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>

        {hasPermission('CREATE_USER') && (
          <div style={{ flex: '0 0 320px', background: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginBottom: '1rem' }}>Cadastrar Usuario</h3>
            {msg && <div style={{ padding: '0.5rem', background: msg.includes('sucesso') ? '#d1e7dd' : '#f8d7da', borderRadius: '4px', marginBottom: '0.75rem' }}>{msg}</div>}
            <form onSubmit={handleSubmit}>
              <label>Nome Completo</label>
              <input value={name} onChange={e => setName(e.target.value)} required placeholder="Joao Silva" style={inputStyle} />
              <label>CPF</label>
              <input value={cpf} onChange={e => setCpf(formatCpf(e.target.value))} required placeholder="000.000.000-00" maxLength={14} style={inputStyle} />
              <label>E-mail</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="usuario@empresa.com" style={inputStyle} />
              <label>Senha</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Minimo 8 caracteres" minLength={8} style={inputStyle} />
              <label>Nivel de Acesso</label>
              <select value={level} onChange={e => setLevel(e.target.value)} style={inputStyle}>
                <option value="EMPLOYEE">Funcionario</option>
                {user?.level === 'MASTER' && <>
                  <option value="ADMIN">Admin</option>
                  <option value="MASTER">Master</option>
                </>}
              </select>
              <button type="submit" style={{ width: '100%', padding: '0.75rem', background: '#00bcd4', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Cadastrar
              </button>
            </form>
          </div>
        )}

        <div style={{ flex: 1, minWidth: '500px' }}>
          <div style={{ background: '#fff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid #dee2e6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h3 style={{ margin: 0 }}>Usuarios da Empresa</h3>
                <span style={{ background: '#6c757d', color: '#fff', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>{filtered.length} usuarios</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome ou e-mail..." style={{ flex: 1, padding: '0.4rem 0.6rem', borderRadius: '4px', border: '1px solid #ccc' }} />
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} aria-label="Filtrar por status" style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid #ccc' }}>
                  <option value="ALL">Todos</option>
                  <option value="ACTIVE">Ativos</option>
                  <option value="BLOCKED">Bloqueados</option>
                  <option value="INACTIVE">Inativos</option>
                </select>
              </div>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
                  <th style={{ padding: '0.75rem' }}>Nome</th>
                  <th style={{ padding: '0.75rem' }}>E-mail</th>
                  <th style={{ padding: '0.75rem' }}>Nivel</th>
                  <th style={{ padding: '0.75rem' }}>Status</th>
                  <th style={{ padding: '0.75rem' }}>Acoes</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.id} style={{ borderTop: '1px solid #dee2e6' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 500 }}>{u.name}</td>
                    <td style={{ padding: '0.75rem' }}>{u.email}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{ background: levelColors[u.level] || '#6c757d', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>{u.level}</span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{ background: statusColors[u.status] || '#6c757d', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>{u.status}</span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                        {hasPermission('EDIT_USER') && u.id !== user?.userId && (
                          <button type="button" onClick={() => setEditingUser(u)} style={btnStyle('#00bcd4')}>Editar</button>
                        )}
                        {hasPermission('MANAGE_USER_STATUS') && u.id !== user?.userId && (
                          <button type="button" onClick={() => toggleStatus(u)} style={btnStyle(u.status === 'ACTIVE' ? '#dc3545' : '#198754')}>
                            {u.status === 'ACTIVE' ? 'Bloquear' : 'Ativar'}
                          </button>
                        )}
                        {hasPermission('MANAGE_PERMISSIONS') && u.level !== 'MASTER' && u.id !== user?.userId && (
                          <button type="button" onClick={() => setPermUser(u)} style={btnStyle('#6f42c1')}>Permissoes</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#6c757d' }}>Nenhum usuario encontrado.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {editingUser && (
        <EditUserModal user={editingUser} currentLevel={user?.level || ''} onClose={() => setEditingUser(null)} onSaved={() => { setEditingUser(null); load(); }} />
      )}
      {permUser && (
        <PermissionsModal user={permUser} onClose={() => setPermUser(null)} onSaved={() => { setPermUser(null); load(); }} />
      )}
    </div>
  );
}
