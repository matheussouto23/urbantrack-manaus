import { useState } from 'react'
import { 
  User, 
  Bus, 
  Clock, 
  TriangleAlert, 
  Radio, 
  Bell, 
  Moon, 
  Settings, 
  Headphones, 
  LogOut, 
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  RefreshCw
} from 'lucide-react'
import { driversList } from '../../data/transitData'

export default function DriverProfile({ 
  currentDriver, 
  onSelectDriver, 
  offlineCount, 
  onSyncQueue, 
  onNavigate 
}) {
  const [appearanceMode, setAppearanceMode] = useState('night') // night, day, auto
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)

  const menuSections = [
    { id: 'dados', label: 'Meus dados profissionais', icon: User, desc: 'Matrícula, CNH e cadastro' },
    { id: 'veiculo', label: 'Meu veículo', icon: Bus, desc: 'UT-101 · Mercedes-Benz O-500' },
    { id: 'historico', label: 'Histórico de viagens', icon: Clock, desc: '142 viagens realizadas no mês' },
    { id: 'ocorrencias', label: 'Minhas ocorrências', icon: TriangleAlert, desc: '3 reportes enviados recentemente', route: '/motorista/avisos' },
    { id: 'conexao', label: 'GPS e conectividade', icon: Radio, desc: 'Diagnóstico e telemetria', route: '/motorista/conexao' },
  ]

  return (
    <div className="driver-container">
      {/* 1. Header Profile Card */}
      <div className="driver-card driver-profile-hero-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
          <div className="driver-avatar-circle">
            <User size={28} color="#FFFFFF" />
          </div>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#F4F8FC', margin: 0 }}>
              {currentDriver?.name || 'Carlos Eduardo Silva'}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <span style={{ fontSize: '11px', color: '#A4BCD1' }}>Motorista · UrbanTrack Manaus</span>
              <span className="driver-status-pill green">● Cadastro Ativo</span>
            </div>
          </div>
        </div>

        {/* Vehicle & Line Summary Row */}
        <div className="driver-profile-stats-row">
          <div className="profile-stat-box">
            <span className="stat-box-label">Veículo Atribuído</span>
            <strong className="stat-box-val" style={{ color: '#00D9FF' }}>{currentDriver?.vehicle || 'UT-101'}</strong>
          </div>
          <div className="profile-stat-box">
            <span className="stat-box-label">Linha Atual</span>
            <strong className="stat-box-val">UT-01 (Norte–Centro)</strong>
          </div>
          <div className="profile-stat-box">
            <span className="stat-box-label">Avaliação Operacional</span>
            <strong className="stat-box-val" style={{ color: '#72E34B' }}>★ {currentDriver?.rating || '4.9'}</strong>
          </div>
        </div>
      </div>

      {/* 2. Operational Menu Links */}
      <div className="driver-card" style={{ padding: '8px 12px' }}>
        {menuSections.map((item, idx) => {
          const Icon = item.icon
          return (
            <div 
              key={item.id}
              className="driver-menu-row"
              onClick={() => {
                if (item.route) onNavigate(item.route)
                else if (item.id === 'conexao') onNavigate('/motorista/conexao')
                else if (item.id === 'ocorrencias') onNavigate('/motorista/avisos')
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className="driver-menu-icon-box">
                  <Icon size={18} color="#00D9FF" />
                </div>
                <div>
                  <strong style={{ fontSize: '13.5px', color: '#F4F8FC' }}>{item.label}</strong>
                  <small style={{ display: 'block', fontSize: '11px', color: '#A4BCD1' }}>{item.desc}</small>
                </div>
              </div>
              <ChevronRight size={16} color="#326789" />
            </div>
          )
        })}
      </div>

      {/* 3. Appearance Preference (Night, Day, Auto) */}
      <div className="driver-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <Moon size={16} color="#00D9FF" />
          <strong style={{ fontSize: '13.5px', color: '#F4F8FC' }}>Modo de Aparência da Cabine</strong>
        </div>

        <div className="segmented-btn-group dark">
          {[
            { id: 'night', label: 'Noturno' },
            { id: 'day', label: 'Diurno' },
            { id: 'auto', label: 'Automático' },
          ].map(m => (
            <button
              key={m.id}
              className={`segmented-btn ${appearanceMode === m.id ? 'active' : ''}`}
              onClick={() => setAppearanceMode(m.id)}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Switch Driver Demo Selector */}
      <div className="driver-card">
        <span style={{ fontSize: '11px', color: '#A4BCD1', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '8px' }}>
          Alternar Condutor (Simulação Acadêmica)
        </span>
        <div style={{ display: 'flex', gap: '8px' }}>
          {(driversList || []).map(drv => (
            <button
              key={drv.id}
              className={`driver-switch-chip ${currentDriver?.id === drv.id ? 'active' : ''}`}
              onClick={() => onSelectDriver?.(drv.id)}
            >
              <span>{drv.name.split(' ')[0]}</span>
              <small>({drv.vehicle})</small>
            </button>
          ))}
        </div>
      </div>

      {/* 5. Logout Button */}
      <button 
        className="driver-logout-btn"
        onClick={() => setShowLogoutModal(true)}
      >
        <LogOut size={18} />
        <span>Encerrar Sessão do Motorista</span>
      </button>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="driver-modal-backdrop" onClick={() => setShowLogoutModal(false)}>
          <div className="driver-modal-card" onClick={e => e.stopPropagation()}>
            <h3 style={{ color: '#F4F8FC', fontSize: '17px', fontWeight: 800, marginBottom: '8px' }}>
              Encerrar Sessão?
            </h3>
            <p style={{ color: '#A4BCD1', fontSize: '13px', lineHeight: 1.4, marginBottom: '16px' }}>
              Certifique-se de que sua viagem atual foi finalizada. Os dados pendentes na fila local serão preservados para envio.
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                className="driver-action-btn btn-secondary-dark"
                onClick={() => setShowLogoutModal(false)}
                style={{ flex: 1 }}
              >
                Voltar
              </button>
              <button 
                className="driver-action-btn btn-danger"
                onClick={() => {
                  setShowLogoutModal(false)
                  onNavigate('/')
                }}
                style={{ flex: 1 }}
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
