import { Home, Route, Clock, AlertTriangle, Bookmark } from 'lucide-react'

export default function PassengerBottomNav({ activeTab = 'home', onSelectTab }) {
  const tabs = [
    { id: 'home', label: 'Início', icon: Home, route: '/usuario' },
    { id: 'linhas', label: 'Linhas', icon: Route, route: '/usuario/linhas' },
    { id: 'proximos', label: 'Próximos', icon: Clock, route: '/usuario/proximos' },
    { id: 'alertas', label: 'Alertas', icon: AlertTriangle, route: '/usuario/alertas' },
    { id: 'favoritos', label: 'Favoritos', icon: Bookmark, route: '/usuario/favoritos' },
  ]

  return (
    <nav className="passenger-dock-bottom-nav" aria-label="Navegação móvel do passageiro">
      <div className="dock-nav-inner">
        {tabs.map(tab => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              className={`dock-tab-btn ${isActive ? 'active' : ''}`}
              onClick={() => onSelectTab?.(tab.route, tab.id)}
              aria-selected={isActive}
            >
              <div className="tab-icon-wrap">
                <Icon size={20} className="tab-icon" />
              </div>
              <span className="tab-label">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
