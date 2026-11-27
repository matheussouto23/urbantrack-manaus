import { useState } from 'react'
import { Users, Plus, Edit, Check, Shield } from 'lucide-react'
import { driversList } from '../../data/transitData'

export default function AdminDrivers() {
  const [drivers, setDrivers] = useState(driversList)

  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><Users size={24} style={{ color: 'var(--primary-bright)' }} /> Gestão de Motoristas</h2>
          <p>Cadastro, alocação de veículos e definição de escalas operacionais</p>
        </div>
      </div>

      <div className="dashboard-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Matrícula</th>
                <th>Nome Completo</th>
                <th>Veículo Atribuído</th>
                <th>Linha</th>
                <th>Turno / Escala</th>
                <th>Viagens Hoje</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map(drv => (
                <tr key={drv.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{drv.matricula}</td>
                  <td style={{ fontWeight: 600 }}>{drv.name}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{drv.vehicle}</td>
                  <td>{drv.line}</td>
                  <td>{drv.shift}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{drv.completedTrips}</td>
                  <td>
                    <span className="vehicle-status-pill fresh">
                      {drv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
