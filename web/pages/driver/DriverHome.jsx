import { useState } from 'react'
import { Play, Navigation, AlertTriangle, Shield, CheckCircle2, Clock, MapPin, Maximize2, AlertCircle } from 'lucide-react'
import { path } from '../../route'

export default function DriverHome({ 
  currentDriver, 
  tripActive, 
  onToggleTrip, 
  tracking, 
  onToggleTracking, 
  onNavigate,
  onSendTestPosition 
}) {
  const [showEndModal, setShowEndModal] = useState(false)
  const driverFirstName = currentDriver?.name?.split(' ')[0] || 'Carlos'

  // Quick incident shortcut categories
  const quickIncidents = [
    { id: 'collision', label: 'Acidente', icon: '💥', desc: 'Colisão na via' },
    { id: 'congestion', label: 'Trânsito', icon: '🚗', desc: 'Congestionamento' },
    { id: 'breakdown', label: 'Pane', icon: '⚠️', desc: 'Falha mecânica' },
    { id: 'obstruction', label: 'Bloqueio', icon: '🚧', desc: 'Via interditada' },
  ]

  function handleEndTripConfirm() {
    setShowEndModal(false)
    onToggleTrip()
  }

  return (
    <div className="driver-container">
      {/* 1. Welcome Card */}
      <div className="driver-card driver-welcome-card">
        <span className="driver-eyebrow">CENTRAL DE OPERAÇÃO DO CONDUTOR</span>
        <h2 className="driver-greeting">Olá, {driverFirstName}!</h2>
        <div className="driver-greeting-meta">
          <span>Quinta-feira, 26 de novembro</span>
          <span className="meta-dot">·</span>
          <span>Turno Manhã (06:00 às 14:00)</span>
        </div>
      </div>

      {/* 2. Assigned Route Card */}
      <div className="driver-card driver-route-card" onClick={() => onNavigate('/motorista/navegacao')} role="button" tabIndex={0}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
          <div>
            <div className="driver-route-badge">Linha UT-01</div>
            <h3 className="driver-route-name">Cidade Nova → Centro</h3>
            <span className="driver-corridor-name">Corredor Norte–Centro · 11.0 km · 7 Paradas</span>
          </div>
          <span className="driver-badge-vehicle">{currentDriver?.vehicle || 'UT-101'}</span>
        </div>

        {/* Schedule Timing Pills */}
        <div className="driver-timing-row">
          <div className="timing-box">
            <span className="timing-label">Saída programada</span>
            <strong className="timing-val">10:00</strong>
          </div>
          <div className="timing-divider" />
          <div className="timing-box">
            <span className="timing-label">Chegada prevista</span>
            <strong className="timing-val" style={{ color: '#00D9FF' }}>10:52</strong>
          </div>
        </div>
      </div>

      {/* 3. Compact Map Preview */}
      <div className="driver-card driver-map-preview-card">
        <div className="map-preview-header">
          <span style={{ fontSize: '11px', color: '#A4BCD1', textTransform: 'uppercase', fontWeight: 700 }}>
            Trecho da Rota em Tempo Real
          </span>
          <button 
            className="driver-expand-map-btn" 
            onClick={() => onNavigate('/motorista/navegacao')}
            title="Abrir mapa de navegação completo"
          >
            <span>Expandir</span>
            <Maximize2 size={13} />
          </button>
        </div>

        {/* Mini SVG corridor preview */}
        <div className="driver-mini-corridor" onClick={() => onNavigate('/motorista/navegacao')}>
          <svg viewBox="0 0 360 80" className="mini-corridor-svg" preserveAspectRatio="none">
            <path
              d="M 20 40 Q 90 20, 180 45 T 340 35"
              fill="none"
              stroke="#00D9FF"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Stops */}
            <circle cx="20" cy="40" r="6" fill="#142D43" stroke="#00D9FF" strokeWidth="2" />
            <circle cx="100" cy="27" r="4" fill="#F4F8FC" />
            <circle cx="180" cy="45" r="4" fill="#F4F8FC" />
            <circle cx="260" cy="40" r="4" fill="#F4F8FC" />
            <circle cx="340" cy="35" r="6" fill="#72E34B" stroke="#FFFFFF" strokeWidth="2" />
            
            {/* Live Bus indicator */}
            <circle cx="140" cy="36" r="8" fill="#00D9FF" stroke="#FFFFFF" strokeWidth="2" />
          </svg>
          <div className="mini-corridor-labels">
            <span>Terminal 3 (Cidade Nova)</span>
            <span style={{ color: '#00D9FF', fontWeight: 700 }}>● UT-101 a caminho</span>
            <span>Centro (Teatro Amazonas)</span>
          </div>
        </div>
      </div>

      {/* 4. Trip Status & Telemetry Card */}
      <div className="driver-card driver-status-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div>
            <span style={{ fontSize: '11px', color: '#A4BCD1', textTransform: 'uppercase', fontWeight: 700 }}>
              Situação da Viagem
            </span>
            <div style={{ fontSize: '16px', fontWeight: 800, color: tripActive ? '#72E34B' : '#A4BCD1', marginTop: '2px' }}>
              {tripActive ? '● Viagem em andamento' : '○ Viagem não iniciada'}
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '11px', color: '#A4BCD1', textTransform: 'uppercase', fontWeight: 700 }}>
              Velocidade Operacional
            </span>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#F4F8FC', fontFamily: 'var(--font-mono)' }}>
              {tripActive ? '32 km/h' : '0 km/h'}
            </div>
          </div>
        </div>

        {/* 5. Main Action Button */}
        {tripActive ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button 
              className="driver-primary-button"
              onClick={() => onNavigate('/motorista/navegacao')}
            >
              <Navigation size={20} />
              <span>CONTINUAR NAVEGAÇÃO DA VIAGEM</span>
            </button>

            <button 
              className="driver-secondary-button-danger"
              onClick={() => setShowEndModal(true)}
            >
              <span>Encerrar Viagem</span>
            </button>
          </div>
        ) : (
          <button 
            className="driver-primary-button"
            onClick={onToggleTrip}
          >
            <Play size={20} fill="#FFFFFF" />
            <span>INICIAR NOVA VIAGEM</span>
          </button>
        )}
      </div>

      {/* 6. Quick Incident Shortcuts */}
      <div className="driver-card driver-incidents-shortcut-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255, 77, 98, 0.15)', color: '#FF4D62', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AlertTriangle size={16} />
          </div>
          <div>
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#F4F8FC', margin: 0 }}>
              Reportar ocorrência na via
            </h3>
            <span style={{ fontSize: '11px', color: '#A4BCD1' }}>
              Comunique rapidamente qualquer incidente à central e aos colegas
            </span>
          </div>
        </div>

        <div className="driver-quick-incidents-grid">
          {quickIncidents.map(inc => (
            <button
              key={inc.id}
              className="driver-quick-inc-btn"
              onClick={() => onNavigate(`/motorista/ocorrencias/nova?cat=${inc.id}`)}
            >
              <span className="inc-btn-icon">{inc.icon}</span>
              <strong className="inc-btn-label">{inc.label}</strong>
              <small className="inc-btn-desc">{inc.desc}</small>
            </button>
          ))}
        </div>
      </div>

      {/* Modal Confirm End Trip */}
      {showEndModal && (
        <div className="driver-modal-backdrop">
          <div className="driver-modal-card">
            <h3 style={{ color: '#F4F8FC', fontSize: '17px', fontWeight: 800, marginBottom: '8px' }}>
              Encerrar Viagem Atual?
            </h3>
            <p style={{ color: '#A4BCD1', fontSize: '13px', lineHeight: 1.4, marginBottom: '16px' }}>
              Ao confirmar, a viagem será registrada como concluída na escala, os dados de telemetria serão finalizados e a central será notificada.
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                className="driver-action-btn btn-secondary-dark"
                onClick={() => setShowEndModal(false)}
                style={{ flex: 1 }}
              >
                Cancelar
              </button>
              <button 
                className="driver-action-btn btn-danger"
                onClick={handleEndTripConfirm}
                style={{ flex: 1 }}
              >
                Confirmar Encerramento
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
