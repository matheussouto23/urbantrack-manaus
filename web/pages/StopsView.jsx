import { useState } from 'react'
import { MapPin, Clock, Bus, CheckCircle2 } from 'lucide-react'
import { stops, fleet, estimate, line } from '../route'

export default function StopsView({ positions, now, snapshot, alerts }) {
  const [selectedBus, setSelectedBus] = useState(fleet[0].id)
  const [selectedStop, setSelectedStop] = useState(stops[6])

  const focusedPos = positions.find(p => p.vehicle === selectedBus)
  const isBroken = alerts.some(a => a.vehicle === selectedBus && a.kind === 'breakdown')
  const prediction = snapshot.source === 'live' && !isBroken 
    ? estimate(focusedPos, selectedStop, now) 
    : null

  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><MapPin size={24} style={{ color: 'var(--accent)' }} /> Pontos e Terminais</h2>
          <p>Localização das paradas e estimativa de chegada em tempo real</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '16px' }}>
        {/* Table of stops */}
        <div className="dashboard-card" style={{ padding: '0', overflow: 'hidden' }}>
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ordem</th>
                  <th>Nome da Parada</th>
                  <th>Latitude</th>
                  <th>Longitude</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {stops.map((stop, idx) => {
                  const isSelected = selectedStop.name === stop.name
                  return (
                    <tr 
                      key={stop.name} 
                      style={{ background: isSelected ? 'rgba(8, 120, 209, 0.15)' : undefined }}
                    >
                      <td style={{ fontFamily: 'var(--font-mono)' }}>0{idx + 1}</td>
                      <td style={{ fontWeight: 600 }}>{stop.name}</td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{stop.coords[0].toFixed(4)}</td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{stop.coords[1].toFixed(4)}</td>
                      <td>
                        <button 
                          className="segmented-btn" 
                          style={{ padding: '4px 8px', fontSize: '11px' }}
                          onClick={() => setSelectedStop(stop)}
                        >
                          Selecionar
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Prediction Calculator (Preserves original passenger view feature!) */}
        <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="panel-header-standard">
            <div className="panel-title">
              <Clock size={16} className="panel-title-icon" />
              <span>Previsão de Chegada</span>
            </div>
          </div>

          <div className="form-group">
            <label>Selecione o Ônibus</label>
            <select 
              className="form-control" 
              value={selectedBus} 
              onChange={e => setSelectedBus(e.target.value)}
            >
              {fleet.map(b => (
                <option key={b.id} value={b.id}>{b.id} — {b.driver}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Ponto de Destino</label>
            <select 
              className="form-control" 
              value={selectedStop.name} 
              onChange={e => setSelectedStop(stops.find(s => s.name === e.target.value))}
            >
              {stops.map(s => (
                <option key={s.name} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>

          <div style={{
            background: 'rgba(6, 21, 38, 0.8)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '16px',
            textAlign: 'center',
            marginTop: '8px'
          }}>
            <small style={{ fontSize: '10px', color: 'var(--text-secondary)', letterSpacing: '1px' }}>
              TEMPO ESTIMADO
            </small>
            <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--accent)', margin: '4px 0' }}>
              {prediction === null ? 'Indisponível' : prediction === 0 ? 'Menos de 1 min' : `~ ${prediction} min`}
            </div>
            <small style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              {focusedPos ? `Última telemetria às ${new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Manaus', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date(focusedPos.timestamp * 1000))}` : 'Aguardando telemetria do veículo'}
            </small>
          </div>

          <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Cálculo baseado no sentido Teatro Amazonas, distância restante e velocidade média operacional de 24 km/h.
          </p>
        </div>
      </div>
    </div>
  )
}
