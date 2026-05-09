import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, hasPermission } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={{
      background: '#0d6efd', padding: '0.75rem 1.5rem',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <Link to="/dashboard" style={{ color: '#fff', textDecoration: 'none', fontWeight: 'bold', fontSize: '1.1rem' }}>
          Sistema de Rotinas
        </Link>
        <Link to="/routines" style={{ color: '#ffffffcc', textDecoration: 'none' }}>Rotinas</Link>
        {hasPermission('MANAGE_PROJECTS') && (
          <Link to="/projects" style={{ color: '#ffffffcc', textDecoration: 'none' }}>Projetos</Link>
        )}
        {hasPermission('VIEW_USERS') && (
          <Link to="/users" style={{ color: '#ffffffcc', textDecoration: 'none' }}>Usuarios</Link>
        )}
        <Link to="/reports" style={{ color: '#ffffffcc', textDecoration: 'none' }}>Relatorios</Link>
        {hasPermission('VIEW_LOGS') && (
          <Link to="/logs" style={{ color: '#ffffffcc', textDecoration: 'none' }}>Logs</Link>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span style={{ color: '#fff' }}>
          {user?.name}
          <span style={{
            background: '#ffffff33', padding: '0.15rem 0.5rem',
            borderRadius: '4px', marginLeft: '0.5rem', fontSize: '0.8rem'
          }}>
            {user?.level}
          </span>
        </span>
        <button onClick={handleLogout} style={{
          background: 'transparent', border: '1px solid #fff', color: '#fff',
          padding: '0.3rem 0.75rem', borderRadius: '4px', cursor: 'pointer'
        }}>
          Sair
        </button>
      </div>
    </nav>
  );
}
