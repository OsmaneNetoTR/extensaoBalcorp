import { useEffect, useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import type { UserResponse } from '../types';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function UsersPage() {
  const { user, hasPermission } = useAuth();
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [msg, setMsg] = useState('');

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

  const inputStyle = { width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' as const, marginBottom: '0.75rem' };

  const levelColors: Record<string, string> = { MASTER: '#dc3545', ADMIN: '#ffc107', EMPLOYEE: '#0d6efd' };
  const statusColors: Record<string, string> = { ACTIVE: '#198754', INACTIVE: '#6c757d', BLOCKED: '#dc3545' };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Navbar />
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.5rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>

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
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Minimo 6 caracteres" minLength={6} style={inputStyle} />
              <label>Nivel de Acesso</label>
              <select value={level} onChange={e => setLevel(e.target.value)} style={inputStyle}>
                <option value="EMPLOYEE">Funcionario</option>
                {user?.level === 'MASTER' && <>
                  <option value="ADMIN">Admin</option>
                  <option value="MASTER">Master</option>
                </>}
              </select>
              <button type="submit" style={{ width: '100%', padding: '0.75rem', background: '#0d6efd', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Cadastrar
              </button>
            </form>
          </div>
        )}

        <div style={{ flex: 1, minWidth: '400px' }}>
          <div style={{ background: '#fff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
            <div style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #dee2e6' }}>
              <h3 style={{ margin: 0 }}>Usuarios da Empresa</h3>
              <span style={{ background: '#6c757d', color: '#fff', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>{users.length} usuarios</span>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
                  <th style={{ padding: '0.75rem' }}>#</th>
                  <th style={{ padding: '0.75rem' }}>Nome</th>
                  <th style={{ padding: '0.75rem' }}>E-mail</th>
                  <th style={{ padding: '0.75rem' }}>CPF</th>
                  <th style={{ padding: '0.75rem' }}>Nivel</th>
                  <th style={{ padding: '0.75rem' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{ borderTop: '1px solid #dee2e6' }}>
                    <td style={{ padding: '0.75rem' }}>{u.id}</td>
                    <td style={{ padding: '0.75rem', fontWeight: 500 }}>{u.name}</td>
                    <td style={{ padding: '0.75rem' }}>{u.email}</td>
                    <td style={{ padding: '0.75rem' }}>{u.cpf}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{ background: levelColors[u.level] || '#6c757d', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>{u.level}</span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{ background: statusColors[u.status] || '#6c757d', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>{u.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
