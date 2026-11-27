import { useState } from 'react'
import { Bus, Radio, Shield, CheckCircle } from 'lucide-react'
import { fleet, line } from '../../route'

export default function AdminVehicles({ positions, now }) {
  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><Bus size={24} style={{ color: 'var(--accent)' }} /> Cadastro e Gestão de Veículos</h2>
          <p>Frota cadastrada, identificação entre veículos reais e simulados</p>
        </div>
      </div>

      <div className="dashboard-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Prefixo</th>
                <th>Modalidade</th>
                <th>Linha Vinculada</th>
                <th>Condutor Designado</th>
                <th>Última Telemetria GPS</th>
                <th>Situação Operacional</th>
              </tr>
            </thead>
            <tbody>
              {fleet.map(bus => {
                const p = positions.find(item => item.vehicle === bus.id)
                const isFresh = p && now - p.timestamp <= 30

                return (
                  <tr key={bus.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-primary)' }}>
                      <span style={{ color: bus.color, marginRight: '6px' }}>●</span>
                      {bus.id}
                    </td>
                    <td>
                      <span style={{ fontSize: '11px', background: 'rgba(8, 120, 209, 0.2)', padding: '3px 8px', borderRadius: '4px', color: '#00C8FF', border: '1px solid rgba(0, 200, 255, 0.3)' }}>
                        Simulado / Virtual
                      </span>
                    </td>
                    <td>{line} Norte–Centro</td>
                    <td>{bus.driver}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      {p ? `${p.latitude.toFixed(4)}, ${p.longitude.toFixed(4)}` : 'Aguardando'}
                    </td>
                    <td>
                      <span className={`vehicle-status-pill ${isFresh ? 'fresh' : ''}`}>
                        {isFresh ? 'Operação Ativa' : 'Aguardando GPS'}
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
