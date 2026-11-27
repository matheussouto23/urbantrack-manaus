import { useState } from 'react'
import { Route, MapPin } from 'lucide-react'
import { linesCatalog } from '../../data/transitData'

export default function AdminLines() {
  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><Route size={24} style={{ color: 'var(--primary-bright)' }} /> Gerenciamento de Linhas e Itinerários</h2>
          <p>Configuração de corredores, terminais, paradas e intervalos de atendimento</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '16px' }}>
        {linesCatalog.map(lineItem => (
          <div key={lineItem.id} className="dashboard-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span className="passenger-line-num-badge large">{lineItem.number}</span>
              <span className="vehicle-status-pill fresh">Ativa</span>
            </div>

            <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '4px' }}>{lineItem.name}</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              {lineItem.origin} ➔ {lineItem.destination}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)' }}>
              <div><strong>Extensão:</strong> {lineItem.distanceKm} km</div>
              <div><strong>Frequência:</strong> A cada {lineItem.frequencyMin} min</div>
              <div><strong>Horário de Operação:</strong> {lineItem.scheduleHours}</div>
              <div><strong>Paradas mapeadas:</strong> {lineItem.stops.length} estações</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
