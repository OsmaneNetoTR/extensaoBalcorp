import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao fazer login.');
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: '#1a1a2e'
    }}>
      <div style={{
        background: '#12121f', padding: '2.5rem', borderRadius: '12px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.3)', width: '100%', maxWidth: '400px',
        border: '1px solid rgba(0, 188, 212, 0.15)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ color: '#00bcd4', fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>
            BALCORP
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>
            Sistema de Rotinas Empresariais
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(220, 53, 69, 0.15)', color: '#ff6b7a', padding: '0.75rem',
            borderRadius: '6px', marginBottom: '1rem', border: '1px solid rgba(220, 53, 69, 0.3)',
            fontSize: '0.85rem'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 500, color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>E-mail</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              required placeholder="admin@empresa.com"
              style={{
                width: '100%', padding: '0.65rem 0.75rem', borderRadius: '6px',
                border: '1px solid rgba(255,255,255,0.1)', boxSizing: 'border-box',
                background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: '0.9rem'
              }} />
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 500, color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>Senha</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              required placeholder="******"
              style={{
                width: '100%', padding: '0.65rem 0.75rem', borderRadius: '6px',
                border: '1px solid rgba(255,255,255,0.1)', boxSizing: 'border-box',
                background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: '0.9rem'
              }} />
          </div>
          <button type="submit" style={{
            width: '100%', padding: '0.75rem', background: '#00bcd4', color: '#fff',
            border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '1rem',
            fontWeight: 600, transition: 'background 0.2s'
          }}>
            Entrar
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem' }}>
          Use: carlos@balcorp.com / 123456
        </p>
      </div>
    </div>
  );
}
