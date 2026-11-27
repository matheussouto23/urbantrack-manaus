import { Info, Check, AlertTriangle, Plus } from 'lucide-react'
import { kinds } from '../../route'

export default function IncidentPanel({ alerts, onOpenNewIncident }) {
  const formatTime = (ts) => {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Manaus',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts * 1000))
  }

  return (
    <div className="dashboard-card incident-list-section">
      <div className="panel-header-standard">
        <div className="panel-title">
          <Info size={16} className="panel-title-icon" />
          <span>Ocorrências na rota</span>
        </div>
        {onOpenNewIncident && (
          <button 
            className="map-icon-btn" 
            style={{ width: '24px', height: '24px' }} 
            onClick={onOpenNewIncident}
            title="Registrar Ocorrência"
          >
            <Plus size={14} />
          </button>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className="incident-empty-state">
          <div>
            <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Nenhuma ocorrência registrada.</p>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Operação normal em todo o corredor</p>
          </div>
          <div className="incident-check-circle">
            <Check size={20} />
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
          {alerts.map(alert => (
            <div 
              key={alert.id || alert.timestamp} 
              style={{
                padding: '8px 10px',
                borderRadius: '6px',
                background: 'rgba(255, 82, 104, 0.08)',
                border: '1px solid rgba(255, 82, 104, 0.3)',
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <AlertTriangle size={13} /> {kinds[alert.kind] || 'Ocorrência'}
                </span>
                <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                  {formatTime(alert.timestamp)}
                </span>
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                {alert.vehicle} · {alert.note || 'Sem detalhes adicionais'}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
