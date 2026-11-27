import { Bus, Users, Shield, Cpu, Gauge, MapPin } from 'lucide-react'
import { fleet, line } from '../route'

export default function FleetView({ positions, now, selected, onSelectVehicle }) {
  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><Bus size={24} style={{ color: 'var(--primary-bright)' }} /> Gestão da Frota</h2>
          <p>Visão cadastral e operacional detalhada dos veículos ativos em Manaus</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        {fleet.map(vehicle => {
          const pos = positions.find(p => p.vehicle === vehicle.id)
          const isFresh = pos && now - pos.timestamp <= 30
          const isSelected = selected === vehicle.id

          return (
            <div 
              key={vehicle.id} 
              className={`dashboard-card ${isSelected ? 'selected' : ''}`}
              style={{
                borderColor: isSelected ? 'var(--primary-bright)' : undefined,
                cursor: 'pointer'
              }}
              onClick={() => onSelectVehicle(vehicle.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div className="metric-icon-box" style={{ width: '42px', height: '42px', borderColor: vehicle.color }}>
                    <Bus size={22} style={{ color: vehicle.color }} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{vehicle.id}</h3>
                    <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Linha {line} · Norte–Centro</p>
                  </div>
                </div>
                <span className={`vehicle-status-pill ${isFresh ? 'fresh' : ''}`}>
                  {isFresh ? '● Operando' : '○ Standby'}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                <div className="stat-item-row">
                  <span style={{ color: 'var(--text-secondary)' }}>Motorista designado:</span>
                  <strong>{vehicle.driver}</strong>
                </div>
                <div className="stat-item-row">
                  <span style={{ color: 'var(--text-secondary)' }}>Velocidade média:</span>
                  <strong>24 km/h</strong>
                </div>
                <div className="stat-item-row">
                  <span style={{ color: 'var(--text-secondary)' }}>Posição GPS:</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>
                    {pos ? `${pos.latitude.toFixed(4)}, ${pos.longitude.toFixed(4)}` : 'Aguardando'}
                  </span>
                </div>
                <div className="stat-item-row">
                  <span style={{ color: 'var(--text-secondary)' }}>Offset no circuito:</span>
                  <span>{(vehicle.offset * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
