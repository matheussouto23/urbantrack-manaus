import { Bell, AlertTriangle, AlertOctagon, Info } from 'lucide-react'
import { kinds } from '../route'

export default function AlertsView({ alerts }) {
  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><Bell size={24} style={{ color: 'var(--accent)' }} /> Central de Alertas e Notificações</h2>
          <p>Histórico e acompanhamento de alertas operacionais no trânsito de Manaus</p>
        </div>
      </div>

      <div className="dashboard-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Severidade</th>
                <th>Tipo de Alerta</th>
                <th>Veículo</th>
                <th>Horário</th>
                <th>Mensagem</th>
              </tr>
            </thead>
            <tbody>
              {alerts.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)' }}>
                    Nenhum alerta crítico ou de atenção ativo no momento.
                  </td>
                </tr>
              ) : (
                alerts.map(a => (
                  <tr key={a.id || a.timestamp}>
                    <td>
                      <span className="vehicle-status-pill" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>
                        Crítico
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{kinds[a.kind] || 'Ocorrência'}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{a.vehicle}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      {new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Manaus', hour: '2-digit', minute: '2-digit' }).format(new Date(a.timestamp * 1000))}
                    </td>
                    <td>{a.note || 'Sem detalhes'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
