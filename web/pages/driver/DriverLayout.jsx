import { useState } from 'react'
import { Home, Navigation, Clock, TriangleAlert, User, Radio, Wifi, WifiOff, ArrowLeft } from 'lucide-react'

export default function DriverLayout({ 
  children, 
  currentSubpage, 
  onNavigate, 
  onGoHome, 
  currentDriver,
  tripActive,
  tracking,
  offlineCount 
}) {
  const isOnline = navigator.onLine
  const driverName = currentDriver?.name?.split(' ')[0] || 'Carlos'
  const vehicleId = currentDriver?.vehicle || 'UT-101'

  // Map subpage to active tab id
  let activeTab = 'home'
  if (currentSubpage === 'navegacao') activeTab = 'navegacao'
  else if (currentSubpage === 'escala' || currentSubpage === 'horarios') activeTab = 'escala'
  else if (currentSubpage === 'avisos' || currentSubpage === 'ocorrencias' || currentSubpage.startsWith('ocorrencias')) activeTab = 'avisos'
  else if (currentSubpage === 'perfil') activeTab = 'perfil'

  return (
    <div className="driver-viewport-container driver-theme">
      {/* Mobile-first / Tablet Frame */}
      <div className="driver-phone-frame">
        {/* Driver Operational Top Bar */}
        <header className="driver-global-header">
          {/* Subtle Blueprint of Teatro Amazonas in Background */}
          <div className="driver-header-blueprint-bg" aria-hidden="true">
            <img src="/assets/manaus/teatro-blueprint.svg" alt="" />
          </div>

          <div className="driver-header-top-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button 
                className="driver-circle-btn" 
                onClick={onGoHome} 
                title="Voltar ao portal principal"
                aria-label="Voltar"
              >
                <ArrowLeft size={16} />
              </button>

              <div className="driver-brand-block">
                <span className="driver-brand-title">UrbanTrack</span>
                <span className="driver-brand-subtitle">MANAUS</span>
              </div>
            </div>

            {/* Vehicle & Driver Badge */}
            <div className="driver-operator-chip">
              <span className="operator-vehicle">{vehicleId}</span>
              <span className="operator-divider">·</span>
              <span className="operator-name">{driverName} · Motorista</span>
            </div>
          </div>

          {/* Operational Indicators Row */}
          <div className="driver-indicators-bar">
            {/* GPS Indicator (Clickable to /motorista/conexao) */}
            <button 
              className={`driver-telemetry-badge ${tracking ? 'active' : 'simulated'}`}
              onClick={() => onNavigate('/motorista/conexao')}
              title="Toque para detalhes do GPS"
            >
              <Radio size={12} className={tracking ? 'pulse-icon' : ''} />
              <span>{tracking ? 'GPS Ativo' : 'GPS Simulado'}</span>
            </button>

            {/* Connection Indicator (Clickable to /motorista/conexao) */}
            <button 
              className={`driver-telemetry-badge ${isOnline ? (offlineCount > 0 ? 'warning' : 'online') : 'offline'}`}
              onClick={() => onNavigate('/motorista/conexao')}
              title="Toque para detalhes de conectividade"
            >
              {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
              <span>{isOnline ? (offlineCount > 0 ? `Sinc (${offlineCount})` : 'Online') : 'Fila Local'}</span>
            </button>

            {/* Trip status badge */}
            <span className={`driver-trip-pill ${tripActive ? 'in-trip' : 'idle'}`}>
              {tripActive ? '● Viagem Ativa' : '○ Em Espera'}
            </span>
          </div>
        </header>

        {/* Scrollable Main Content */}
        <main className="driver-main-scrollable">
          {children}
        </main>

        {/* Fixed Driver Bottom Navigation (5 Tabs) */}
        <nav className="driver-bottom-nav" aria-label="Navegação do motorista">
          <button 
            className={`driver-nav-item ${activeTab === 'home' ? 'active' : ''}`}
            onClick={() => onNavigate('/motorista')}
          >
            <Home size={22} />
            <span>Início</span>
          </button>

          <button 
            className={`driver-nav-item ${activeTab === 'navegacao' ? 'active' : ''}`}
            onClick={() => onNavigate('/motorista/navegacao')}
          >
            <Navigation size={22} />
            <span>Navegação</span>
          </button>

          <button 
            className={`driver-nav-item ${activeTab === 'escala' ? 'active' : ''}`}
            onClick={() => onNavigate('/motorista/escala')}
          >
            <Clock size={22} />
            <span>Escala</span>
          </button>

          <button 
            className={`driver-nav-item ${activeTab === 'avisos' ? 'active' : ''}`}
            onClick={() => onNavigate('/motorista/avisos')}
          >
            <TriangleAlert size={22} />
            <span>Avisos</span>
          </button>

          <button 
            className={`driver-nav-item ${activeTab === 'perfil' ? 'active' : ''}`}
            onClick={() => onNavigate('/motorista/perfil')}
          >
            <User size={22} />
            <span>Perfil</span>
          </button>
        </nav>
      </div>
    </div>
  )
}
