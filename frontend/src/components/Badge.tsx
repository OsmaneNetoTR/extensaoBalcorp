interface BadgeProps {
  value: string;
  type: 'priority' | 'status';
}

export default function Badge({ value, type }: BadgeProps) {
  const colors: Record<string, string> = type === 'priority'
    ? { HIGH: '#dc3545', MEDIUM: '#ffc107', LOW: '#198754' }
    : { PENDING: '#ffc107', IN_PROGRESS: '#0dcaf0', COMPLETED: '#198754', CANCELLED: '#dc3545' };
  const labels: Record<string, string> = type === 'priority'
    ? { HIGH: 'Alta', MEDIUM: 'Media', LOW: 'Baixa' }
    : { PENDING: 'Pendente', IN_PROGRESS: 'Em Progresso', COMPLETED: 'Concluida', CANCELLED: 'Cancelada' };
  return (
    <span style={{ background: colors[value] || '#6c757d', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
      {labels[value] || value}
    </span>
  );
}
