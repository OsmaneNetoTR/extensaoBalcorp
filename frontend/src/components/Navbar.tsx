import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, hasPermission } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkStyle = { color: 'rgba(255,255,255,0.7)', textDecoration: 'none', fontSize: '0.9rem', transition: 'color 0.2s' };

  return (
    <nav style={{
      background: '#1a1a2e', padding: '0.75rem 1.5rem',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      borderBottom: '1px solid rgba(0, 188, 212, 0.15)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <Link to="/dashboard" style={{ color: '#00bcd4', textDecoration: 'none', fontWeight: 'bold', fontSize: '1.1rem' }}>
          BALCORP
        </Link>
        <Link to="/routines" style={linkStyle}>Rotinas</Link>
        {hasPermission('MANAGE_PROJECTS') && (
          <Link to="/projects" style={linkStyle}>Projetos</Link>
        )}
        {hasPermission('VIEW_USERS') && (
          <Link to="/users" style={linkStyle}>Usuarios</Link>
        )}
        <Link to="/reports" style={linkStyle}>Relatorios</Link>
        {hasPermission('VIEW_LOGS') && (
          <Link to="/logs" style={linkStyle}>Logs</Link>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>
          {user?.name}
          <span style={{
            background: 'rgba(0, 188, 212, 0.2)', color: '#00bcd4',
            padding: '0.15rem 0.5rem', borderRadius: '4px',
            marginLeft: '0.5rem', fontSize: '0.75rem', border: '1px solid rgba(0, 188, 212, 0.3)'
          }}>
            {user?.level}
          </span>
        </span>
        <button type="button" onClick={handleLogout} style={{
          background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', color: 'rgba(255,255,255,0.7)',
          padding: '0.3rem 0.75rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem',
          transition: 'border-color 0.2s'
        }}>
          Sair
        </button>
      </div>
    </nav>
  );
}
