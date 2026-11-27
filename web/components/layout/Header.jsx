import { useState, useEffect } from 'react'
import { Bus, Clock, CloudSun, Bell, Settings, Maximize2, Minimize2, Radio, Menu } from 'lucide-react'

export default function Header({ snapshot, alertsCount, onOpenAlerts, onOpenSettings, onToggleSidebar }) {
  const [timeStr, setTimeStr] = useState('')
  const [dateStr, setDateStr] = useState('')
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    function updateClock() {
      const now = new Date()
      const timeFormatted = new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Manaus',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(now)
      const dateFormatted = new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Manaus',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(now)
      setTimeStr(`${timeFormatted} (AMT)`)
      setDateStr(dateFormatted)
    }
    updateClock()
    const interval = setInterval(updateClock, 1000)
    return () => clearInterval(interval)
  }, [])

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {})
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {})
    }
  }

  const sourceLabels = {
    live: 'Monitoramento ativo',
    cache: 'Última cópia salva',
    offline: 'Serviço offline',
    loading: 'Conectando...',
  }
  const currentStatusClass = snapshot.source || 'loading'

  return (
    <header className="app-header">
      <div className="header-left">
        <button 
          className="map-icon-btn menu-toggle-btn" 
          onClick={onToggleSidebar}
          title="Alternar menu"
          aria-label="Alternar menu"
          style={{ marginRight: '4px' }}
        >
          <Menu size={18} />
        </button>

        <div className="header-brand">
          <div className="header-brand-icon">
            <Bus size={22} />
          </div>
          <div className="header-brand-titles">
            <h1>UrbanTrack <span style={{ fontSize: '11px', letterSpacing: '2px', color: 'var(--text-secondary)' }}>MANAUS</span></h1>
            <p>Centro de Operações da Mobilidade · Transporte Público de Manaus</p>
          </div>
        </div>

        <div className="header-divider" />

        <div className="header-center-info">
          <div className="header-info-chip">
            <span>📅</span>
            <span>{dateStr || '26 de nov. de 2026'}</span>
          </div>
          <div className="header-info-chip clock">
            <Clock size={14} style={{ color: 'var(--primary-bright)' }} />
            <span>{timeStr || '11:00:00 (AMT)'}</span>
          </div>
          <div className="header-info-chip">
            <CloudSun size={15} style={{ color: 'var(--warning)' }} />
            <span>30°C Parcialmente nublado</span>
          </div>
        </div>
      </div>

      <div className="header-right">
        <div className={`status-badge ${currentStatusClass}`}>
          <span className="dot" />
          <span>{sourceLabels[snapshot.source] || 'Monitoramento ativo'}</span>
        </div>

        <button 
          className="header-action-btn" 
          title="Notificações e Alertas" 
          onClick={onOpenAlerts}
          aria-label="Abrir alertas"
        >
          <Bell size={18} />
          {alertsCount > 0 && <span className="badge-count">{alertsCount}</span>}
        </button>

        <button 
          className="header-action-btn" 
          title="Configurações do Sistema" 
          onClick={onOpenSettings}
          aria-label="Configurações"
        >
          <Settings size={18} />
        </button>

        <button 
          className="header-action-btn" 
          title="Alternar Tela Cheia" 
          onClick={toggleFullscreen}
          aria-label="Alternar tela cheia"
        >
          {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
        </button>
      </div>
    </header>
  )
}
