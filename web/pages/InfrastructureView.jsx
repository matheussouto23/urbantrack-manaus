import { Server, Database, HardDrive, CheckCircle2, AlertCircle } from 'lucide-react'

export default function InfrastructureView({ snapshot }) {
  const isHealthy = snapshot.source === 'live'

  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><Server size={24} style={{ color: 'var(--accent)' }} /> Infraestrutura e Microsserviços</h2>
          <p>Estado dos serviços backend, conexões de rede e persistência SQLite</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        <div className="dashboard-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <h3 style={{ fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Server size={18} style={{ color: 'var(--primary-bright)' }} />
              Serviço de Ingestão GPS
            </h3>
            <span className={`vehicle-status-pill ${isHealthy ? 'fresh' : ''}`}>
              {isHealthy ? 'Porta 8001 Ativa' : 'Desconectado'}
            </span>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div><strong>Endpoint:</strong> <code>http://127.0.0.1:8001/positions</code></div>
            <div><strong>Autenticação:</strong> Bearer Token SHA-256</div>
            <div><strong>Banco:</strong> SQLite <code>data/urbantrack-ingest.sqlite3</code></div>
          </div>
        </div>

        <div className="dashboard-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <h3 style={{ fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Database size={18} style={{ color: 'var(--accent)' }} />
              Serviço de Consulta e Cache
            </h3>
            <span className={`vehicle-status-pill ${snapshot.source !== 'offline' ? 'fresh' : ''}`}>
              Porta 8000 Ativa
            </span>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div><strong>Endpoint:</strong> <code>http://127.0.0.1:8000/positions</code></div>
            <div><strong>Origem atual:</strong> <code>{snapshot.source}</code></div>
            <div><strong>Banco:</strong> SQLite <code>data/urbantrack-query.sqlite3</code></div>
          </div>
        </div>
      </div>
    </div>
  )
}
