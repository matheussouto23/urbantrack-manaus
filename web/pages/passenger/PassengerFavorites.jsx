import { useState, useEffect } from 'react'
import { Bookmark, Route, Trash2, ArrowRight, Bus, Clock } from 'lucide-react'
import { linesCatalog } from '../../data/transitData'

export default function PassengerFavorites({ onNavigate }) {
  const [favLines, setFavLines] = useState([])

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('urbantrack_fav_lines') || '[]')
      if (saved.length === 0) {
        localStorage.setItem('urbantrack_fav_lines', JSON.stringify(['UT-01']))
        setFavLines(['UT-01'])
      } else {
        setFavLines(saved)
      }
    } catch {
      setFavLines(['UT-01'])
    }
  }, [])

  function removeFavorite(id, e) {
    e.stopPropagation()
    const updated = favLines.filter(lineId => lineId !== id)
    setFavLines(updated)
    localStorage.setItem('urbantrack_fav_lines', JSON.stringify(updated))
  }

  const lines = linesCatalog.filter(l => favLines.includes(l.id))

  return (
    <div className="passenger-subpage-container">
      {/* Header */}
      <div className="subpage-header">
        <h2>Meus Favoritos</h2>
        <p>Acesso rápido às suas linhas e trajetos do dia a dia</p>
      </div>

      {lines.length === 0 ? (
        <div
          className="passenger-card-clean"
          style={{ textAlign: 'center', padding: '36px 20px', borderRadius: '18px' }}
        >
          <div
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '50%',
              background: 'rgba(22, 119, 255, 0.1)',
              color: '#1677FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 12px auto',
            }}
          >
            <Bookmark size={24} />
          </div>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
            Nenhum favorito salvo
          </h3>
          <p style={{ fontSize: '13px', color: '#64748B', marginTop: '6px' }}>
            Navegue em <strong>Linhas</strong> e toque no ícone de marcador para salvar seus trajetos mais frequentes.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {lines.map(lineItem => (
            <div
              key={lineItem.id}
              className="passenger-line-card"
              onClick={() => onNavigate(`/usuario/linhas/${lineItem.id}`)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
                <span className="passenger-line-num-badge">{lineItem.number}</span>
                <div style={{ flex: 1 }}>
                  <h3>{lineItem.name}</h3>
                  <p>
                    {lineItem.origin} ➔ {lineItem.destination}
                  </p>
                  <div className="line-meta-row">
                    <span className="line-meta-item">
                      <Clock size={12} color="#1677FF" />
                      <strong>Frequência a cada {lineItem.frequencyMin} min</strong>
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={e => removeFavorite(lineItem.id, e)}
                className="passenger-circle-btn"
                title="Remover favorito"
                aria-label="Remover favorito"
                style={{ marginLeft: '10px', flexShrink: 0 }}
              >
                <Trash2 size={16} style={{ color: '#EF4444' }} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
