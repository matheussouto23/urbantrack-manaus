import { useState } from 'react'
import { TriangleAlert, CheckCircle, XCircle, Share2, AlertTriangle } from 'lucide-react'
import { kinds } from '../../route'

export default function AdminIncidentModeration({ alerts, onConfirmAlert }) {
  const [moderated, setModerated] = useState({})

  function handleAction(id, action) {
    setModerated(prev => ({ ...prev, [id]: action }))
  }

  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><TriangleAlert size={24} style={{ color: 'var(--warning)' }} /> Moderação de Ocorrências</h2>
          <p>Validação de avisos transmitidos por motoristas e publicação de alertas para os passageiros</p>
        </div>
      </div>

      <div className="dashboard-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Veículo</th>
                <th>Horário</th>
                <th>Detalhes</th>
                <th>Situação Administrativa</th>
                <th>Ações de Moderação</th>
              </tr>
            </thead>
            <tbody>
              {alerts.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)' }}>
                    Nenhuma ocorrência pendente de moderação no momento.
                  </td>
                </tr>
              ) : (
                alerts.map(a => {
                  const state = moderated[a.id] || 'confirmed'
                  return (
                    <tr key={a.id || a.timestamp}>
                      <td style={{ fontWeight: 600, color: 'var(--danger)' }}>
                        {kinds[a.kind] || 'Ocorrência'}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{a.vehicle}</td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>
                        {new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Manaus', hour: '2-digit', minute: '2-digit' }).format(new Date(a.timestamp * 1000))}
                      </td>
                      <td>{a.note || 'Sem observações'}</td>
                      <td>
                        <span className={`vehicle-status-pill ${state === 'confirmed' ? 'fresh' : ''}`}>
                          {state === 'confirmed' ? 'Publicado aos Passageiros' : state === 'rejected' ? 'Rejeitado' : 'Resolvido'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button 
                            className="segmented-btn active" 
                            style={{ fontSize: '10px', padding: '4px 8px' }}
                            onClick={() => handleAction(a.id, 'confirmed')}
                          >
                            Publicar
                          </button>
                          <button 
                            className="segmented-btn" 
                            style={{ fontSize: '10px', padding: '4px 8px', color: 'var(--danger)' }}
                            onClick={() => handleAction(a.id, 'rejected')}
                          >
                            Rejeitar
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
