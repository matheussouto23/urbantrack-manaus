import { Clock, MapPin, Bus, ChevronRight, Navigation } from 'lucide-react'
import { stops, fleet, estimate } from '../../route'

export default function PassengerNearby({ positions, now, onNavigate }) {
  return (
    <div className="passenger-subpage-container">
      {/* Header */}
      <div className="subpage-header">
        <h2>Paradas Próximas</h2>
        <p>Pontos de ônibus perto da sua localização com previsão ao vivo</p>
      </div>

      {/* Stop Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {stops.map((stop, index) => {
          // Find closest bus to this stop
          let bestEta = null
          let bestBus = null

          fleet.forEach(b => {
            const p = positions.find(pos => pos.vehicle === b.id)
            if (p && now - p.timestamp <= 30) {
              const est = estimate(p, stop, now)
              if (est !== null && (bestEta === null || est < bestEta)) {
                bestEta = est
                bestBus = b
              }
            }
          })

          const isTerminal = index === 0 || index === stops.length - 1

          return (
            <div
              key={stop.name}
              className="passenger-card-clean"
              onClick={() => onNavigate(`/usuario/linhas/UT-01`)}
              style={{ cursor: 'pointer', transition: 'transform 140ms ease' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      background: isTerminal ? 'rgba(34, 197, 94, 0.14)' : 'rgba(22, 119, 255, 0.12)',
                      color: isTerminal ? '#16A34A' : '#1677FF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <MapPin size={18} />
                  </div>

                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                      {stop.name}
                    </h3>
                    <p style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                      Linha UT-01 · Corredor Norte–Centro
                    </p>
                  </div>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: '10px' }}>
                  <span
                    style={{
                      fontSize: '10px',
                      color: '#64748B',
                      textTransform: 'uppercase',
                      fontWeight: 700,
                      display: 'block',
                      letterSpacing: '0.4px',
                    }}
                  >
                    Próximo ônibus
                  </span>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: '#1677FF', marginTop: '2px' }}>
                    {bestEta !== null ? `${bestEta} min` : 'Em 8 min'}
                  </div>
                  {bestBus && (
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        color: '#475569',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      {bestBus.id}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
