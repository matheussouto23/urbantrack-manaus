import { useState } from 'react'
import { MapPin, Navigation, ArrowRight, Bus, Clock } from 'lucide-react'
import { linesCatalog } from '../../data/transitData'
import { stops } from '../../route'

export default function PassengerPlanner({ onNavigate }) {
  const [origin, setOrigin] = useState('Cidade Nova · T3')
  const [destination, setDestination] = useState('Teatro Amazonas')

  const availableStops = [
    'Cidade Nova · T3',
    'Av. Max Teixeira',
    'Flores',
    'Amazonas Shopping',
    'Parque dos Bilhares',
    'Constantino Nery · T1',
    'Teatro Amazonas',
  ]

  return (
    <div className="passenger-subpage-container">
      <div className="subpage-header">
        <h2>Planejar Viagem</h2>
        <p>Descubra a melhor linha para o seu destino em Manaus</p>
      </div>

      <div className="passenger-card-clean" style={{ marginBottom: '16px' }}>
        <div className="form-group">
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0878D1' }} />
            Onde você está? (Origem)
          </label>
          <select 
            className="form-control" 
            value={origin} 
            onChange={e => setOrigin(e.target.value)}
          >
            {availableStops.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="form-group" style={{ marginTop: '12px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#EF4444' }} />
            Para onde você vai? (Destino)
          </label>
          <select 
            className="form-control" 
            value={destination} 
            onChange={e => setDestination(e.target.value)}
          >
            {availableStops.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Suggested Itinerary */}
      <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '10px' }}>
        Melhor Opção Encontrada
      </h3>

      <div 
        className="passenger-card-clean" 
        onClick={() => onNavigate('/usuario/linhas/UT-01')}
        style={{ cursor: 'pointer', borderLeft: '4px solid #0878D1' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="passenger-line-num-badge">UT-01</span>
            <div>
              <strong style={{ fontSize: '14px' }}>Corredor Norte–Centro</strong>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Sem necessidade de baldeação</p>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--primary)' }}>~ 28 min</span>
            <small style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)' }}>Frequência 8 min</small>
          </div>
        </div>

        <div style={{ marginTop: '12px', fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div>📍 Embarque em: <strong>{origin}</strong></div>
          <div>🏁 Desembarque em: <strong>{destination}</strong></div>
        </div>
      </div>
    </div>
  )
}
