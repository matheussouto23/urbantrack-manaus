import { Bus, ArrowRight } from 'lucide-react'

export default function NearbyBusCards({ positions = [], onSelectBus, onSeeAll }) {
  // Pre-calculated ETAs and cards matching the reference mockup
  const nearbyBuses = [
    {
      id: 'UT-101',
      number: 'UT-101',
      destination: 'Centro',
      eta: '6 min',
      color: '#22C55E', // verde
      colorBg: 'rgba(34, 197, 94, 0.12)',
      colorBorder: 'rgba(34, 197, 94, 0.4)',
      status: 'Em operação',
    },
    {
      id: 'UT-102',
      number: 'UT-102',
      destination: 'Centro',
      eta: '12 min',
      color: '#0878D1', // ciano/azul
      colorBg: 'rgba(46, 197, 255, 0.12)',
      colorBorder: 'rgba(46, 197, 255, 0.4)',
      status: 'Em operação',
    },
    {
      id: 'UT-103',
      number: 'UT-103',
      destination: 'Centro',
      eta: '18 min',
      color: '#F59E0B', // amarelo/dourado
      colorBg: 'rgba(245, 158, 11, 0.12)',
      colorBorder: 'rgba(245, 158, 11, 0.4)',
      status: 'Em operação',
    },
  ]

  return (
    <section className="nearby-buses-section">
      <div className="nearby-section-header">
        <div className="section-title-wrap">
          <Bus size={18} className="title-bus-icon" />
          <h3 className="section-title">Próximos ônibus na sua região</h3>
        </div>
        <button className="see-all-btn" onClick={onSeeAll}>
          Ver todos <ArrowRight size={14} />
        </button>
      </div>

      <div className="nearby-cards-scroller">
        {nearbyBuses.map((bus, idx) => (
          <div
            key={bus.id}
            className={`nearby-bus-card card-variant-${idx}`}
            onClick={() => onSelectBus?.(bus.id)}
            style={{ borderColor: bus.colorBorder }}
          >
            {/* Bus watermark background */}
            <div className="bus-card-watermark" aria-hidden="true">
              <Bus size={64} opacity={0.06} />
            </div>

            {/* Header: Tag + Destination */}
            <div className="bus-card-top">
              <span
                className="bus-number-badge"
                style={{ backgroundColor: bus.colorBg, color: bus.color }}
              >
                <Bus size={12} />
                {bus.number}
              </span>
              <span className="bus-dest-label">➔ {bus.destination}</span>
            </div>

            {/* Main ETA */}
            <div className="bus-card-eta">
              <span className="eta-number">{bus.eta}</span>
            </div>

            {/* Status dot */}
            <div className="bus-card-status">
              <span className="status-dot green" />
              <span className="status-label">{bus.status}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
