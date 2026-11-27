import { useState } from 'react'
import { Activity, Radio, RefreshCw, Filter, ArrowUpRight } from 'lucide-react'
import { fleet, line } from '../route'

export default function MonitoringView({ positions, now, snapshot }) {
  const [filter, setFilter] = useState('all')

  const formatTime = (ts) => {
    if (!ts) return '—'
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Manaus',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(ts * 1000))
  }

  const filtered = positions.filter(pos => {
    if (filter === 'all') return true
    const isFresh = now - pos.timestamp <= 30
    if (filter === 'online') return isFresh
    if (filter === 'offline') return !isFresh
    return true
  })

  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><Activity size={24} style={{ color: 'var(--accent)' }} /> Monitoramento em Tempo Real</h2>
          <p>Telemetria contínua dos veículos GPS e telemetria de rede</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <select 
            className="form-control" 
            value={filter} 
            onChange={e => setFilter(e.target.value)}
          >
            <option value="all">Todos os veículos</option>
            <option value="online">Online (&le; 30s)</option>
            <option value="offline">Sem atualização</option>
          </select>
        </div>
      </div>

      <div className="dashboard-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Veículo</th>
                <th>Linha</th>
                <th>Motorista</th>
                <th>Latitude</th>
                <th>Longitude</th>
                <th>Última Transmissão</th>
                <th>Idade do Sinal</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {fleet.map(vehicle => {
                const pos = positions.find(p => p.vehicle === vehicle.id)
                const age = pos ? now - pos.timestamp : null
                const isFresh = age !== null && age <= 30

                return (
                  <tr key={vehicle.id}>
                    <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                      <span style={{ color: vehicle.color, marginRight: '6px' }}>●</span>
                      {vehicle.id}
                    </td>
                    <td>{line}</td>
                    <td>{vehicle.driver}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{pos ? pos.latitude.toFixed(6) : '—'}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{pos ? pos.longitude.toFixed(6) : '—'}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{formatTime(pos?.timestamp)}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{age !== null ? `${age}s` : '—'}</td>
                    <td>
                      <span className={`vehicle-status-pill ${isFresh ? 'fresh' : ''}`}>
                        {isFresh ? '● Online' : pos ? '▲ Atrasado' : '○ Aguardando'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
