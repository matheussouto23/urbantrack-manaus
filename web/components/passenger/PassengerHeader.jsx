import { ArrowLeft, MapPin, Moon, Sun } from 'lucide-react'

export default function PassengerHeader({ onBack, darkMode, onToggleTheme }) {
  return (
    <header className="passenger-top-header">
      <div className="passenger-header-left">
        <button 
          className="passenger-circle-btn" 
          onClick={onBack} 
          title="Voltar ao portal"
          aria-label="Voltar"
        >
          <ArrowLeft size={18} />
        </button>

        <div className="passenger-brand-group">
          <div className="passenger-logo-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.5 2.8C2.1 10.8 2 11 2 11.2V16c0 .6.4 1 1 1h2" />
              <circle cx="7" cy="17" r="2" />
              <path d="M9 17h6" />
              <circle cx="17" cy="17" r="2" />
            </svg>
          </div>
          <div className="passenger-brand-text">
            <span className="brand-name">UrbanTrack</span>
            <span className="brand-city">MANAUS</span>
          </div>
          <div className="passenger-badge-pill">
            Passageiro
          </div>
        </div>
      </div>

      <div className="passenger-header-right">
        <div className="passenger-location-chip">
          <MapPin size={12} className="loc-pin" />
          <span>Manaus, AM</span>
        </div>

        <div className="header-divider" />

        <button 
          className="passenger-circle-btn" 
          onClick={onToggleTheme}
          title={darkMode ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
          aria-label="Alternar tema"
        >
          {darkMode ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </header>
  )
}
