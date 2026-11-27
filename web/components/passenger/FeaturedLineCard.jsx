import { useState } from 'react'
import { Bus, Clock, Bookmark, ChevronRight, CheckCircle2 } from 'lucide-react'

export default function FeaturedLineCard({
  line = {
    id: 'UT-01',
    number: 'Linha UT-01',
    route: 'Cidade Nova → Centro',
    etaMin: 6,
    activeBuses: 3,
    status: 'Operando normalmente',
  },
  onOpenDetails,
  isFavorite = false,
  onToggleFavorite,
}) {
  const [fav, setFav] = useState(isFavorite)

  function handleBookmark(e) {
    e.stopPropagation()
    const next = !fav
    setFav(next)
    onToggleFavorite?.(next)
  }

  return (
    <div className="featured-line-card" onClick={onOpenDetails}>
      {/* Top Row: Icon + Title + Bookmark */}
      <div className="featured-card-header">
        <div className="featured-icon-box">
          <Bus size={22} color="#FFFFFF" />
        </div>

        <div className="featured-title-box">
          <h2 className="featured-title">{line.number}</h2>
          <span className="featured-subtitle">{line.route}</span>
        </div>

        <button
          className={`featured-bookmark-btn ${fav ? 'active' : ''}`}
          onClick={handleBookmark}
          title={fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          aria-label="Favoritar linha"
        >
          <Bookmark size={19} fill={fav ? '#2EC5FF' : 'none'} color={fav ? '#2EC5FF' : '#94ABC2'} />
        </button>
      </div>

      {/* Middle Metrics: ETA + Active Fleet */}
      <div className="featured-metrics-row">
        <div className="featured-metric-item">
          <div className="metric-header">
            <Clock size={13} className="metric-icon" />
            <span>Próximo ônibus</span>
          </div>
          <div className="metric-value">
            {line.etaMin} <span className="metric-unit">min</span>
          </div>
        </div>

        <div className="featured-metric-divider" />

        <div className="featured-metric-item">
          <div className="metric-header">
            <Bus size={13} className="metric-icon" />
            <span>Ônibus ativos</span>
          </div>
          <div className="metric-value">{line.activeBuses}</div>
        </div>
      </div>

      {/* Bottom Status Pill */}
      <div className="featured-status-pill">
        <div className="status-pill-left">
          <CheckCircle2 size={16} className="status-check-icon" />
          <span className="status-text">{line.status}</span>
        </div>
        <ChevronRight size={16} className="status-arrow-icon" />
      </div>
    </div>
  )
}
