import { Settings, Key, Shield, Sliders } from 'lucide-react'

export default function SettingsView({ token, setToken }) {
  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><Settings size={24} style={{ color: 'var(--accent)' }} /> Configurações do Sistema</h2>
          <p>Parâmetros operacionais, segurança e conexão com o cluster de microsserviços</p>
        </div>
      </div>

      <div style={{ maxWidth: '640px' }} className="dashboard-card">
        <h3 style={{ fontSize: '15px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Key size={16} style={{ color: 'var(--primary-bright)' }} />
          Credencial de Transmissão (TRACKER_TOKEN)
        </h3>

        <div className="form-group">
          <label>Token Secreto de Ingestão</label>
          <input 
            type="password" 
            className="form-control" 
            value={token} 
            onChange={e => setToken(e.target.value)} 
            placeholder="Informe o token para autorizar transmissões..."
          />
          <small style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
            Este token autoriza o envio de posições sintéticas e alertas via <code>POST /positions</code> e <code>POST /alerts</code>.
          </small>
        </div>
      </div>
    </div>
  )
}
