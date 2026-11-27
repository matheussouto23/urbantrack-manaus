import { Bus } from 'lucide-react'
import { fleet } from '../../route'

export default function VehicleList({ positions, selected, onSelect, now }) {
  return (
    <div className="dashboard-card vehicle-list-section">
      <div className="panel-header-standard">
        <div className="panel-title">
          <Bus size={16} className="panel-title-icon" />
          <span>Veículos</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {fleet.map(vehicle => {
          const position = positions.find(item => item.vehicle === vehicle.id)
          const isFresh = position && now - position.timestamp <= 30
          const isSelected = selected === vehicle.id

          return (
            <div
              key={vehicle.id}
              className={`vehicle-row-card ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelect(vehicle.id)}
              role="button"
              tabIndex={0}
              title={`Selecionar ${vehicle.id}`}
            >
              <div className="vehicle-row-left">
                <div className="vehicle-badge-icon" style={{ borderColor: vehicle.color }}>
                  <Bus size={16} style={{ color: vehicle.color || 'var(--primary-bright)' }} />
                </div>
                <div className="vehicle-info">
                  <strong>{vehicle.id}</strong>
                  <small>{vehicle.driver}</small>
                </div>
              </div>

              <span className={`vehicle-status-pill ${isFresh ? 'fresh' : ''}`}>
                {isFresh ? 'Recente' : position ? 'Sem sinal' : 'Aguardando'}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
