import { useEffect, useState } from 'react';
import type { LogPage } from '../types';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const LOG_COLORS: Record<string, string> = { INFO: '#198754', WARNING: '#ffc107', ERROR: '#dc3545' };

export default function LogsPage() {
  const [data, setData] = useState<LogPage | null>(null);
  const [page, setPage] = useState(0);
  const [level, setLevel] = useState('');
  const [error, setError] = useState('');

  const load = (p: number, lv: string) => {
    const params: Record<string, string | number> = { page: p, size: 20 };
    if (lv) params.level = lv;
    setError('');
    api.get('/logs', { params })
      .then(res => setData(res.data))
      .catch(err => {
        const status = err.response?.status;
        if (status === 403) {
          setError('Acesso negado. Voce nao tem permissao para visualizar logs (VIEW_LOGS).');
        } else if (status === 401) {
          setError('Sessao expirada. Faca login novamente.');
        } else {
          setError('Erro ao carregar logs. Tente novamente.');
        }
      });
  };

  useEffect(() => { load(page, level); }, [page, level]);

  const handleLevelChange = (lv: string) => {
    setLevel(lv);
    setPage(0);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Navbar />
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ margin: 0 }}>Logs do Sistema</h2>
          <select value={level} onChange={e => handleLevelChange(e.target.value)} style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid #ccc' }}>
            <option value="">Todos os Niveis</option>
            <option value="INFO">INFO</option>
            <option value="WARNING">WARNING</option>
            <option value="ERROR">ERROR</option>
          </select>
        </div>

        {error && (
          <div style={{ padding: '1rem', background: '#f8d7da', color: '#842029', borderRadius: '6px', marginBottom: '1rem', border: '1px solid #f5c2c7' }}>
            {error}
          </div>
        )}

        <div style={{ background: '#fff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
                <th style={{ padding: '0.75rem', width: '80px' }}>Nivel</th>
                <th style={{ padding: '0.75rem' }}>Mensagem</th>
                <th style={{ padding: '0.75rem', width: '100px' }}>Contexto</th>
                <th style={{ padding: '0.75rem', width: '140px' }}>Usuario</th>
                <th style={{ padding: '0.75rem', width: '160px' }}>Data</th>
              </tr>
            </thead>
            <tbody>
              {data?.content.map(log => (
                <tr key={log.id} style={{ borderTop: '1px solid #dee2e6' }}>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ background: LOG_COLORS[log.level] || '#6c757d', color: '#fff', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.75rem' }}>
                      {log.level}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem', fontSize: '0.85rem' }}>{log.message}</td>
                  <td style={{ padding: '0.75rem', fontSize: '0.8rem', color: '#6c757d' }}>{log.context}</td>
                  <td style={{ padding: '0.75rem', fontSize: '0.85rem' }}>{log.userName}</td>
                  <td style={{ padding: '0.75rem', fontSize: '0.8rem' }}>{new Date(log.createdAt).toLocaleString('pt-BR')}</td>
                </tr>
              ))}
              {!error && data && data.content.length === 0 && (
                <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#6c757d' }}>Nenhum log encontrado.</td></tr>
              )}
            </tbody>
          </table>

          {data && data.totalPages > 1 && (
            <div style={{ padding: '1rem', display: 'flex', justifyContent: 'center', gap: '0.5rem', borderTop: '1px solid #dee2e6' }}>
              <button type="button" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
                style={{ padding: '0.3rem 0.75rem', borderRadius: '4px', border: '1px solid #ccc', cursor: page === 0 ? 'default' : 'pointer', opacity: page === 0 ? 0.5 : 1, background: '#fff' }}>
                Anterior
              </button>
              <span style={{ padding: '0.3rem 0.75rem', fontSize: '0.9rem' }}>
                Pagina {data.number + 1} de {data.totalPages}
              </span>
              <button type="button" onClick={() => setPage(p => p + 1)} disabled={page >= data.totalPages - 1}
                style={{ padding: '0.3rem 0.75rem', borderRadius: '4px', border: '1px solid #ccc', cursor: page >= data.totalPages - 1 ? 'default' : 'pointer', opacity: page >= data.totalPages - 1 ? 0.5 : 1, background: '#fff' }}>
                Proximo
              </button>
            </div>
          )}
        </div>

        {data && !error && (
          <div style={{ marginTop: '0.75rem', textAlign: 'center', color: '#6c757d', fontSize: '0.8rem' }}>
            {data.totalElements} registros encontrados
          </div>
        )}
      </div>
    </div>
  );
}
