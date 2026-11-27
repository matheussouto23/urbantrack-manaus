import { useState, useRef, useEffect } from 'react'
import { Search, X, ArrowRight, Clock, MapPin } from 'lucide-react'
import { linesCatalog } from '../../data/transitData'
import { stops } from '../../route'

export default function SearchBar({ onSelectLine, onSelectStop }) {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const wrapperRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const trimmed = query.trim().toLowerCase()
  const matchedLines = trimmed.length >= 1
    ? linesCatalog.filter(
        l =>
          l.number.toLowerCase().includes(trimmed) ||
          l.name.toLowerCase().includes(trimmed) ||
          l.origin.toLowerCase().includes(trimmed) ||
          l.destination.toLowerCase().includes(trimmed) ||
          l.via.some(v => v.toLowerCase().includes(trimmed))
      )
    : []

  const matchedStops = trimmed.length >= 2
    ? stops.filter(s => s.name.toLowerCase().includes(trimmed))
    : []

  return (
    <div className="passenger-search-container" ref={wrapperRef}>
      <div className="search-bar-card">
        <Search size={19} className="search-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="Qual ônibus você procura?"
          value={query}
          onChange={e => {
            setQuery(e.target.value)
            setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
          aria-label="Qual ônibus você procura?"
        />
        {query && (
          <button
            className="clear-search-btn"
            onClick={() => {
              setQuery('')
              setIsOpen(false)
            }}
            title="Limpar pesquisa"
            aria-label="Limpar pesquisa"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {isOpen && (matchedLines.length > 0 || matchedStops.length > 0 || trimmed.length === 0) && (
        <div className="search-dropdown-menu">
          {trimmed.length === 0 ? (
            <div className="search-recent-section">
              <span className="search-section-label">Sugestões rápidas</span>
              <div
                className="dropdown-item"
                onClick={() => {
                  setQuery('')
                  setIsOpen(false)
                  onSelectLine('UT-01')
                }}
              >
                <span className="line-pill ut-01">UT-01</span>
                <div className="item-text">
                  <strong>Cidade Nova ➔ Centro</strong>
                  <small>Via Djalma Batista e Constantino Nery</small>
                </div>
                <ArrowRight size={14} className="item-arrow" />
              </div>
              <div
                className="dropdown-item"
                onClick={() => {
                  setQuery('')
                  setIsOpen(false)
                  onSelectLine('UT-02')
                }}
              >
                <span className="line-pill ut-02">UT-02</span>
                <div className="item-text">
                  <strong>Jorge Teixeira ➔ Centro</strong>
                  <small>Via Av. Autaz Mirim e André Araújo</small>
                </div>
                <ArrowRight size={14} className="item-arrow" />
              </div>
            </div>
          ) : (
            <>
              {matchedLines.map(l => (
                <div
                  key={l.id}
                  className="dropdown-item"
                  onClick={() => {
                    setQuery('')
                    setIsOpen(false)
                    onSelectLine(l.id)
                  }}
                >
                  <span className="line-pill ut-01">{l.number}</span>
                  <div className="item-text">
                    <strong>{l.name}</strong>
                    <small>{l.origin} ➔ {l.destination}</small>
                  </div>
                  <ArrowRight size={14} className="item-arrow" />
                </div>
              ))}

              {matchedStops.map(st => (
                <div
                  key={st.name}
                  className="dropdown-item"
                  onClick={() => {
                    setQuery('')
                    setIsOpen(false)
                    onSelectStop?.(st)
                  }}
                >
                  <div className="stop-mini-icon">
                    <MapPin size={14} />
                  </div>
                  <div className="item-text">
                    <strong>{st.name}</strong>
                    <small>Parada de ônibus · Linha UT-01</small>
                  </div>
                  <ArrowRight size={14} className="item-arrow" />
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
