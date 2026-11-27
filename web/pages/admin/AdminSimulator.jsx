import { useState } from 'react'
import { Play, Pause, FastForward, Sliders, RefreshCw, Bus } from 'lucide-react'
import { fleet } from '../../route'

export default function AdminSimulator({ positions, now }) {
  const [speedMultiplier, setSpeedMultiplier] = useState(1)
  const [isPaused, setIsPaused] = useState(false)
  const [injectedIncident, setInjectedIncident] = useState(null)

  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><Sliders size={24} style={{ color: 'var(--accent)' }} /> Controle do Simulador GPS</h2>
          <p>Parâmetros da simulação acadêmica, velocidade virtual e injeção de eventos no corredor</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        {/* Controls */}
        <div className="dashboard-card">
          <h3 style={{ fontSize: '15px', marginBottom: '14px' }}>Parâmetros da Simulação</h3>

          <div className="form-group">
            <label>Velocidade da Simulação ({speedMultiplier}x):</label>
            <input 
              type="range" 
              min="1" 
              max="5" 
              value={speedMultiplier} 
              onChange={e => setSpeedMultiplier(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent)' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
            <button 
              className={`btn-secondary ${isPaused ? 'active' : ''}`}
              onClick={() => setIsPaused(!isPaused)}
            >
              {isPaused ? <Play size={15} /> : <Pause size={15} />}
              <span>{isPaused ? 'Retomar Simulação' : 'Pausar Simulação'}</span>
            </button>
          </div>
        </div>

        {/* Live buses */}
        <div className="dashboard-card">
          <h3 style={{ fontSize: '15px', marginBottom: '14px' }}>Veículos Virtuais Conectados</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {fleet.map(v => {
              const p = positions.find(item => item.vehicle === v.id)
              return (
                <div key={v.id} className="stat-item-row" style={{ padding: '6px 0', borderBottom: '1px solid rgba(24, 87, 127, 0.2)' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: v.color }}>● {v.id}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{v.driver}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
                    {p ? `${p.latitude.toFixed(4)}, ${p.longitude.toFixed(4)}` : 'Aguardando'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
