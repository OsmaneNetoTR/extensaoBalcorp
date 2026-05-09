import { useState, useEffect } from 'react';
import type { UserResponse, PermissionInfo } from '../types';
import api from '../api/axios';

interface Props {
  user: UserResponse;
  onClose: () => void;
  onSaved: () => void;
}

export default function PermissionsModal({ user, onClose, onSaved }: Props) {
  const [allPermissions, setAllPermissions] = useState<PermissionInfo[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set(user.permissions || []));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/users/permissions').then(res => setAllPermissions(res.data)).catch(() => {});
  }, []);

  const toggle = (name: string) => {
    const next = new Set(selected);
    if (next.has(name)) {
      next.delete(name);
    } else {
      next.add(name);
    }
    setSelected(next);
  };

  const handleSave = async () => {
    setLoading(true);
    setError('');
    try {
      await api.put(`/users/${user.id}/permissions`, { permissions: Array.from(selected) });
      onSaved();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao salvar permissoes.');
    } finally {
      setLoading(false);
    }
  };

  const permDescriptions: Record<string, string> = {
    CREATE_USER: 'Cadastrar novos usuarios',
    VIEW_USERS: 'Visualizar lista de usuarios',
    EDIT_USER: 'Editar dados de usuarios',
    MANAGE_USER_STATUS: 'Bloquear ou ativar usuarios',
    MANAGE_PERMISSIONS: 'Gerenciar permissoes de usuarios',
    CREATE_ROUTINE: 'Criar e editar rotinas',
    VIEW_ROUTINES: 'Visualizar rotinas',
    DELEGATE_ROUTINE: 'Delegar rotinas para funcionarios',
    UPDATE_ACTION_STATUS: 'Atualizar status de acoes',
    MANAGE_PROJECTS: 'Criar e gerenciar projetos',
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={onClose}>
      <div style={{ background: '#fff', borderRadius: '8px', padding: '1.5rem', width: '450px', maxHeight: '90vh', overflow: 'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0 }}>Permissoes — {user.name}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>X</button>
        </div>

        <p style={{ color: '#6c757d', fontSize: '0.85rem', marginBottom: '1rem' }}>
          Ative ou desative permissoes individuais para este usuario.
        </p>

        {error && <div style={{ padding: '0.5rem', background: '#f8d7da', borderRadius: '4px', marginBottom: '0.75rem', color: '#842029' }}>{error}</div>}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {allPermissions.map(p => (
            <label key={p.name} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.75rem', background: selected.has(p.name) ? '#e7f1ff' : '#f8f9fa', borderRadius: '6px', cursor: 'pointer', border: `1px solid ${selected.has(p.name) ? '#0d6efd' : '#dee2e6'}`, transition: 'all 0.15s' }}>
              <div style={{ position: 'relative', width: '40px', height: '22px', flexShrink: 0 }}>
                <input type="checkbox" checked={selected.has(p.name)} onChange={() => toggle(p.name)} style={{ position: 'absolute', opacity: 0, width: '100%', height: '100%', cursor: 'pointer', margin: 0 }} />
                <div style={{ width: '40px', height: '22px', borderRadius: '11px', background: selected.has(p.name) ? '#0d6efd' : '#ccc', transition: 'background 0.15s', position: 'relative' }}>
                  <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '2px', left: selected.has(p.name) ? '20px' : '2px', transition: 'left 0.15s', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }} />
                </div>
              </div>
              <div>
                <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{p.name}</div>
                <div style={{ color: '#6c757d', fontSize: '0.8rem' }}>{permDescriptions[p.name] || p.description}</div>
              </div>
            </label>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
          <button onClick={onClose} style={{ flex: 1, padding: '0.6rem', background: '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancelar</button>
          <button onClick={handleSave} disabled={loading} style={{ flex: 1, padding: '0.6rem', background: '#0d6efd', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Salvando...' : 'Salvar Permissoes'}
          </button>
        </div>
      </div>
    </div>
  );
}
