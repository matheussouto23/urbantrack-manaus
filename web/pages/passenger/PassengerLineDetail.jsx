import { useState } from 'react'
import { ArrowLeft, Bookmark, Bus, MapPin, Clock, Share2, Check, ChevronRight } from 'lucide-react'
import { linesCatalog } from '../../data/transitData'
import { fleet, stops, estimate } from '../../route'

export default function PassengerLineDetail({ lineId, onNavigate, positions = [], now }) {
  const line = linesCatalog.find(l => l.id === lineId) || linesCatalog[0]
  const [direction, setDirection] = useState('ida') // ida or volta
  const [isFavorite, setIsFavorite] = useState(() => {
    try {
      const favs = JSON.parse(localStorage.getItem('urbantrack_fav_lines') || '[]')
      return favs.includes(line.id)
    } catch {
      return false
    }
  })

  function toggleFavorite() {
    try {
      let favs = JSON.parse(localStorage.getItem('urbantrack_fav_lines') || '[]')
      if (favs.includes(line.id)) {
        favs = favs.filter(id => id !== line.id)
        setIsFavorite(false)
      } else {
        favs.push(line.id)
        setIsFavorite(true)
      }
      localStorage.setItem('urbantrack_fav_lines', JSON.stringify(favs))
    } catch {}
  }

  const stopList = direction === 'ida' ? line.stops : [...line.stops].reverse()

  return (
    <div className="passenger-subpage-container">
      {/* Top Nav Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button
          onClick={() => onNavigate('/usuario/linhas')}
          className="passenger-circle-btn"
          aria-label="Voltar para linhas"
        >
          <ArrowLeft size={18} />
        </button>

        <span style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
          Detalhes da Linha
        </span>

        <button
          onClick={toggleFavorite}
          className="passenger-circle-btn"
          title={isFavorite ? 'Remover dos favoritos' : 'Favoritar linha'}
          aria-label="Favoritar"
        >
          <Bookmark size={17} style={{ fill: isFavorite ? '#1677FF' : 'none', color: isFavorite ? '#1677FF' : '#94A3B8' }} />
        </button>
      </div>

      {/* Main Line Summary Card */}
      <div className="passenger-card-clean">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <span className="passenger-line-num-badge large">{line.number}</span>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              {line.name}
            </h2>
            <p style={{ fontSize: '12.5px', color: '#475569', marginTop: '2px' }}>
              Extensão total: <strong>{line.distanceKm} km</strong> · Frequência: <strong>{line.frequencyMin} min</strong>
            </p>
          </div>
        </div>

        {/* Direction Switcher */}
        <div className="segmented-btn-group" style={{ width: '100%', marginTop: '6px' }}>
          <button
            className={`segmented-btn ${direction === 'ida' ? 'active' : ''}`}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => setDirection('ida')}
          >
            Ida: {line.destination}
          </button>
          <button
            className={`segmented-btn ${direction === 'volta' ? 'active' : ''}`}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => setDirection('volta')}
          >
            Volta: {line.origin}
          </button>
        </div>
      </div>

      {/* Section Title */}
      <div style={{ marginTop: '2px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
          Itinerário e Sequência de Paradas
        </h3>
        <p style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
          {stopList.length} pontos cadastrados neste sentido
        </p>
      </div>

      {/* Interactive Vertical Timeline */}
      <div className="vertical-timeline-container">
        {stopList.map((stop, idx) => {
          // Check if any bus is approaching this stop
          const approachingBus = fleet.find(b => {
            const pos = positions.find(p => p.vehicle === b.id)
            if (!pos) return false
            const est = estimate(pos, stop, now)
            return est !== null && est <= 3
          })

          const isStart = idx === 0
          const isEnd = idx === stopList.length - 1

          return (
            <div key={stop.name} className="timeline-stop-row">
              <div className="timeline-axis">
                <div className={`timeline-dot ${isStart || isEnd ? 'terminal' : ''}`} />
                {idx < stopList.length - 1 && <div className="timeline-line" />}
              </div>

              <div className="timeline-stop-info">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '13.5px', color: '#0F172A', fontWeight: 700 }}>
                    {stop.name}
                  </strong>
                  {isStart && <span className="timeline-tag">Partida</span>}
                  {isEnd && <span className="timeline-tag destination">Destino</span>}
                </div>

                {approachingBus && (
                  <div className="timeline-bus-approaching">
                    <Bus size={13} style={{ color: approachingBus.color || '#1677FF' }} />
                    <span><strong>{approachingBus.id}</strong> chegando em ~2 min</span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
