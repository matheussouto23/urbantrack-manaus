import { CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react'
import { kinds } from '../../route'

export default function PassengerAlerts({ alerts = [] }) {
  return (
    <div className="passenger-subpage-container">
      {/* Header */}
      <div className="subpage-header">
        <h2>Avisos e Ocorrências</h2>
        <p>Situação operacional das vias e alertas confirmados no trânsito de Manaus</p>
      </div>

      {alerts.length === 0 ? (
        <div
          className="passenger-card-clean"
          style={{ textAlign: 'center', padding: '36px 20px', borderRadius: '18px' }}
        >
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: 'rgba(34, 197, 94, 0.12)',
              color: '#22C55E',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px auto',
            }}
          >
            <CheckCircle2 size={32} />
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>
            Tráfego Normal
          </h3>
          <p
            style={{
              fontSize: '13px',
              color: '#475569',
              marginTop: '6px',
              lineHeight: 1.5,
              maxWidth: '300px',
              margin: '6px auto 0 auto',
            }}
          >
            Nenhuma ocorrência crítica reportada na linha UT-01. Todas as viagens operando dentro da regularidade e velocidade normal.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {alerts.map(alert => (
            <div
              key={alert.id || alert.timestamp}
              className="passenger-alert-card"
              style={{
                background: '#FFFFFF',
                border: '1px solid #FECDD3',
                borderLeft: '4px solid #EF4444',
                borderRadius: '16px',
                padding: '16px',
                boxShadow: '0 2px 8px rgba(239, 68, 68, 0.08)',
              }}
            >
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    background: 'rgba(239, 68, 68, 0.12)',
                    color: '#EF4444',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <AlertTriangle size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#DC2626' }}>
                      {kinds[alert.kind] || 'Alerta no Corredor'}
                    </h3>
                    <span
                      style={{
                        fontSize: '10px',
                        fontFamily: 'var(--font-mono)',
                        color: '#64748B',
                        fontWeight: 600,
                      }}
                    >
                      {new Intl.DateTimeFormat('pt-BR', {
                        timeZone: 'America/Manaus',
                        hour: '2-digit',
                        minute: '2-digit',
                      }).format(new Date(alert.timestamp * 1000))}
                    </span>
                  </div>
                  <p style={{ fontSize: '12.5px', color: '#475569', marginTop: '4px', lineHeight: 1.4 }}>
                    {alert.note || 'Atenção redobrada na via. Equipes operacionais acompanhando o fluxo.'}
                  </p>
                  <div
                    style={{
                      marginTop: '8px',
                      fontSize: '11px',
                      color: '#1677FF',
                      fontWeight: 700,
                    }}
                  >
                    Linha afetada: Corredor Norte–Centro (UT-01)
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
