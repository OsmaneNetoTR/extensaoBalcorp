import { useState, FormEvent } from 'react';
import type { UserResponse } from '../types';
import api from '../api/axios';

interface Props {
  user: UserResponse;
  currentLevel: string;
  onClose: () => void;
  onSaved: () => void;
}

export default function EditUserModal({ user, currentLevel, onClose, onSaved }: Props) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [level, setLevel] = useState(user.level);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.put(`/users/${user.id}`, { name, email, level });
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
      <div style={{ background: '#fff', borderRadius: '8px', padding: '1.5rem', width: '400px', maxHeight: '90vh', overflow: 'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0 }}>Editar Usuario</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>X</button>
        </div>

        {error && <div style={{ padding: '0.5rem', background: '#f8d7da', borderRadius: '4px', marginBottom: '0.75rem', color: '#842029' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>Nome</label>
          <input value={name} onChange={e => setName(e.target.value)} required style={inputStyle} />
          <label>E-mail</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required style={inputStyle} />
          {currentLevel === 'MASTER' && (
            <>
              <label>Nivel</label>
              <select value={level} onChange={e => setLevel(e.target.value)} style={inputStyle}>
                <option value="EMPLOYEE">Funcionario</option>
                <option value="ADMIN">Admin</option>
                <option value="MASTER">Master</option>
              </select>
            </>
          )}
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
