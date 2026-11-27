import { useState } from 'react'
import { TriangleAlert, Plus, Send, CheckCircle } from 'lucide-react'
import { kinds, fleet, line } from '../route'

export default function IncidentsView({ alerts, positions, token, onReportIncident, sending, feedback }) {
  const [selectedVehicle, setSelectedVehicle] = useState(fleet[0].id)
  const [kind, setKind] = useState('collision')
  const [note, setNote] = useState('')

  const formatTime = (ts) => {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Manaus',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(ts * 1000))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onReportIncident({ vehicle: selectedVehicle, kind, note })
    setNote('')
  }

  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><TriangleAlert size={24} style={{ color: 'var(--warning)' }} /> Registro de Ocorrências</h2>
          <p>Ocorrências no corredor, acidentes na via, panes e manutenções emergenciais</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '16px' }}>
        {/* Alerts table */}
        <div className="dashboard-card" style={{ padding: '0', overflow: 'hidden' }}>
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Veículo</th>
                  <th>Horário</th>
                  <th>Detalhes</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {alerts.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)' }}>
                      Nenhuma ocorrência registrada nas últimas 24 horas. Operação regular.
                    </td>
                  </tr>
                ) : (
                  alerts.map(a => (
                    <tr key={a.id || a.timestamp}>
                      <td style={{ fontWeight: 600, color: 'var(--danger)' }}>
                        {kinds[a.kind] || 'Ocorrência'}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{a.vehicle}</td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{formatTime(a.timestamp)}</td>
                      <td>{a.note || 'Sem observações'}</td>
                      <td><span className="vehicle-status-pill">Ativo</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Form to submit incident (Preserves Driver incident reporting functionality) */}
        <div className="dashboard-card">
          <div className="panel-header-standard" style={{ marginBottom: '14px' }}>
            <div className="panel-title">
              <Plus size={16} className="panel-title-icon" />
              <span>Reportar Nova Ocorrência</span>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Veículo com Ocorrência</label>
              <select 
                className="form-control" 
                value={selectedVehicle} 
                onChange={e => setSelectedVehicle(e.target.value)}
              >
                {fleet.map(v => (
                  <option key={v.id} value={v.id}>{v.id} — {v.driver}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Tipo de Evento</label>
              <select 
                className="form-control" 
                value={kind} 
                onChange={e => setKind(e.target.value)}
              >
                {Object.entries(kinds).map(([val, name]) => (
                  <option key={val} value={val}>{name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Descrição / Observações</label>
              <textarea 
                className="form-control" 
                rows={3} 
                value={note} 
                onChange={e => setNote(e.target.value)}
                placeholder="Ex: Interrupção na faixa exclusiva perto do Amazonas Shopping..."
                maxLength={240}
              />
            </div>

            <button 
              type="submit" 
              className="btn-primary" 
              style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
              disabled={sending}
            >
              <Send size={15} />
              <span>{sending ? 'Transmitindo...' : 'Transmitir à Central e Motoristas'}</span>
            </button>

            {feedback && (
              <p style={{ marginTop: '10px', fontSize: '12px', color: 'var(--accent)', textAlign: 'center' }}>
                {feedback}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}
