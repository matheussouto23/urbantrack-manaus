import { 
  Home, Activity, Bus, Route, MapPin, TriangleAlert, 
  BarChart3, Gauge, Server, FlaskConical, FileText, Bell, 
  Settings, ChevronLeft, ChevronRight, Users, Sliders, ShieldCheck, ArrowLeft
} from 'lucide-react'

export const navItems = [
  { id: 'visao', label: 'Visão da Operação', icon: Home },
  { id: 'monitoramento', label: 'Monitoramento', icon: Activity },
  { id: 'frota', label: 'Frota', icon: Bus },
  { id: 'motoristas', label: 'Gestão de Motoristas', icon: Users },
  { id: 'veiculos', label: 'Gestão de Veículos', icon: Bus },
  { id: 'linhas', label: 'Gestão de Linhas', icon: Route },
  { id: 'moderacao', label: 'Moderação de Ocorrências', icon: ShieldCheck },
  { id: 'rotas', label: 'Rotas e Corredores', icon: Route },
  { id: 'terminais', label: 'Pontos e Terminais', icon: MapPin },
  { id: 'ocorrencias', label: 'Ocorrências', icon: TriangleAlert },
  { id: 'simulador', label: 'Controle do Simulador', icon: Sliders },
  { id: 'indicadores', label: 'Indicadores', icon: BarChart3 },
  { id: 'qualidade', label: 'Qualidade Operacional', icon: Gauge },
  { id: 'infraestrutura', label: 'Infraestrutura', icon: Server },
  { id: 'laboratorio', label: 'Laboratório de Testes', icon: FlaskConical },
  { id: 'relatorios', label: 'Relatórios', icon: FileText },
  { id: 'alertas', label: 'Alertas', icon: Bell },
  { id: 'configuracoes', label: 'Configurações', icon: Settings },
]

export default function Sidebar({ activePage, setActivePage, collapsed, setCollapsed, onGoHome }) {
  return (
    <aside className={`app-sidebar ${collapsed ? 'collapsed' : ''}`} aria-label="Menu administrativo">
      <div className="sidebar-logo">
        <img src="/assets/branding/logo-icon.svg" alt="UrbanTrack Manaus" width={34} height={34} />
        {!collapsed && (
          <div className="sidebar-logo-text">
            <span className="title">UrbanTrack</span>
            <span className="subtitle">MANAUS</span>
          </div>
        )}
      </div>

      {/* Button back to Portal */}
      <button 
        className="sidebar-item" 
        onClick={onGoHome}
        style={{ margin: '8px 10px 0 10px', width: 'calc(100% - 20px)', color: 'var(--accent)' }}
        title="Voltar ao Portal Principal"
      >
        <ArrowLeft size={16} />
        {!collapsed && <span>Portal Inicial</span>}
      </button>

      <nav className="sidebar-nav">
        {navItems.map(({ id, label, icon: Icon }) => {
          const isActive = activePage === id
          return (
            <button
              key={id}
              className={`sidebar-item ${isActive ? 'active' : ''}`}
              onClick={() => setActivePage(id)}
              title={collapsed ? label : undefined}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={17} style={{ color: isActive ? '#fff' : 'inherit', flexShrink: 0 }} />
              {!collapsed && <span>{label}</span>}
            </button>
          )
        })}
      </nav>

      <div className="sidebar-footer">
        {!collapsed && (
          <div className="teatro-card" title="Teatro Amazonas - Patrimônio Cultural de Manaus">
            <img src="/assets/manaus/teatro-sidebar.webp" alt="Teatro Amazonas Iluminado" />
            <div className="teatro-card-overlay">
              <span>TEATRO AMAZONAS</span>
              <span>1896</span>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="sidebar-tag">
            <span className="dot" />
            {!collapsed && <span>MANAUS / AM</span>}
          </div>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="map-icon-btn"
            style={{ width: '28px', height: '28px' }}
            title={collapsed ? 'Expandir menu' : 'Recolher menu'}
            aria-label="Alternar menu lateral"
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>
      </div>
    </aside>
  )
}
