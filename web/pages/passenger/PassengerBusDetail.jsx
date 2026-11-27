import { ArrowLeft, Bus, Clock, MapPin, Gauge, ShieldCheck, AlertTriangle } from 'lucide-react'
import { fleet, line, stops, estimate } from '../../route'

export default function PassengerBusDetail({ busId, onNavigate, positions = [], now, alerts = [] }) {
  const vehicle = fleet.find(b => b.id === busId) || fleet[0]
  const pos = positions.find(p => p.vehicle === vehicle.id)
  const isFresh = pos && now - pos.timestamp <= 30

  // Calculate ETA to destination (Teatro Amazonas, stop 6)
  const destStop = stops[6]
  const etaMinutes = pos && isFresh ? estimate(pos, destStop, now) : 14

  return (
    <div className="passenger-subpage-container">
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          onClick={() => onNavigate('/usuario')}
          className="passenger-circle-btn"
          aria-label="Voltar para início"
        >
          <ArrowLeft size={18} />
        </button>
        <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
          Rastreamento ao Vivo
        </h2>
      </div>

      {/* Main Bus Status Card */}
      <div className="passenger-card-clean">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              className="passenger-line-num-badge large"
              style={{
                backgroundColor: vehicle.color || '#1677FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
              }}
            >
              <Bus size={22} />
            </div>
            <div>
              <h2
                style={{
                  fontSize: '20px',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 800,
                  color: '#0F172A',
                  margin: 0,
                }}
              >
                {vehicle.id}
              </h2>
              <span style={{ fontSize: '12px', color: '#475569', fontWeight: 600 }}>
                Linha UT-01 · Corredor Norte–Centro
              </span>
            </div>
          </div>

          <span className={`vehicle-status-pill ${isFresh ? 'fresh' : ''}`}>
            {isFresh ? '● Em trânsito' : '● Em operação'}
          </span>
        </div>

        {/* Big ETA Display */}
        <div className="eta-large-box">
          <span
            style={{
              fontSize: '10px',
              textTransform: 'uppercase',
              color: '#64748B',
              fontWeight: 800,
              letterSpacing: '0.5px',
              display: 'block',
            }}
          >
            Chegada ao Centro (Teatro Amazonas)
          </span>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#1677FF', margin: '4px 0 2px 0' }}>
            ~ {etaMinutes} minutos
          </div>
          <span style={{ fontSize: '11px', color: '#475569' }}>
            Velocidade operacional estimada em 24 km/h
          </span>
        </div>
      </div>

      {/* Operational Specs Card */}
      <div className="passenger-card-clean">
        <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', marginBottom: '8px' }}>
          Informações Operacionais
        </h3>

        <div className="stat-item-row">
          <span>Condutor:</span>
          <strong>{vehicle.driver || 'Carlos Silva'}</strong>
        </div>

        <div className="stat-item-row">
          <span>Lotação estimada:</span>
          <strong style={{ color: '#16A34A' }}>Assentos disponíveis (45%)</strong>
        </div>

        <div className="stat-item-row">
          <span>Acessibilidade:</span>
          <strong>100% Adaptado (PCD)</strong>
        </div>

        <div className="stat-item-row">
          <span>Ar-condicionado:</span>
          <strong style={{ color: '#1677FF' }}>Ligado / 22°C</strong>
        </div>

        <div className="stat-item-row">
          <span>Telemetria:</span>
          <strong style={{ color: '#16A34A' }}>GPS Ativo (Transmissão recente)</strong>
        </div>
      </div>
    </div>
  )
}
