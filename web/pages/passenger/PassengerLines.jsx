import { useState } from 'react'
import { Search, ChevronRight, Bus, Clock, CheckCircle2, X } from 'lucide-react'
import { linesCatalog } from '../../data/transitData'

export default function PassengerLines({ onNavigate }) {
  const [filter, setFilter] = useState('')

  const filtered = linesCatalog.filter(
    l =>
      l.number.toLowerCase().includes(filter.toLowerCase()) ||
      l.name.toLowerCase().includes(filter.toLowerCase()) ||
      l.origin.toLowerCase().includes(filter.toLowerCase()) ||
      l.destination.toLowerCase().includes(filter.toLowerCase()) ||
      l.via.some(v => v.toLowerCase().includes(filter.toLowerCase()))
  )

  return (
    <div className="passenger-subpage-container">
      {/* Header */}
      <div className="subpage-header">
        <h2>Linhas de Manaus</h2>
        <p>Consulte itinerários, frequências e veículos ativos no corredor</p>
      </div>

      {/* Styled Search Bar */}
      <div className="subpage-search-wrapper">
        <Search size={18} style={{ color: '#64748B', flexShrink: 0 }} />
        <input
          type="text"
          placeholder="Filtrar por número ou avenida..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
          aria-label="Filtrar linhas"
        />
        {filter && (
          <button
            onClick={() => setFilter('')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}
            aria-label="Limpar filtro"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Lines List */}
      <div className="passenger-lines-list">
        {filtered.map(lineItem => (
          <div
            key={lineItem.id}
            className="passenger-line-card"
            onClick={() => onNavigate(`/usuario/linhas/${lineItem.id}`)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
              <div className="passenger-line-num-badge">
                {lineItem.number}
              </div>

              <div style={{ flex: 1 }}>
                <h3>{lineItem.name}</h3>
                <p>
                  {lineItem.origin} ➔ {lineItem.destination}
                </p>

                <div className="line-meta-row">
                  <span className="line-meta-item">
                    <Clock size={12} color="#1677FF" />
                    <strong>{lineItem.frequencyMin} min</strong>
                  </span>
                  <span className="line-meta-item">
                    <Bus size={12} color="#1677FF" />
                    <span>{lineItem.busesCount} veículos</span>
                  </span>
                  <span className="line-meta-item" style={{ color: '#16A34A' }}>
                    <CheckCircle2 size={12} />
                    <span>Normal</span>
                  </span>
                </div>
              </div>
            </div>

            <ChevronRight size={19} style={{ color: '#1677FF', flexShrink: 0, marginLeft: '8px' }} />
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="passenger-card-clean" style={{ textAlign: 'center', padding: '28px 16px' }}>
            <p style={{ color: '#64748B' }}>Nenhuma linha encontrada para "{filter}".</p>
          </div>
        )}
      </div>
    </div>
  )
}
