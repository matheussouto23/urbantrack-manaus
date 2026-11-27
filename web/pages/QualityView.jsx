import { Gauge, CheckCircle2, Award, ShieldAlert } from 'lucide-react'

export default function QualityView() {
  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><Gauge size={24} style={{ color: 'var(--accent)' }} /> Qualidade Operacional</h2>
          <p>Índices de pontualidade, cumprimento de viagens e conformidade com o plano de transporte</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
        <div className="dashboard-card">
          <small style={{ color: 'var(--text-secondary)' }}>Índice de Pontualidade</small>
          <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>94%</div>
          <span style={{ fontSize: '11px', color: 'var(--success)' }}>Faixa de tolerância &plusmn; 3 min</span>
        </div>

        <div className="dashboard-card">
          <small style={{ color: 'var(--text-secondary)' }}>Índice de Regularidade</small>
          <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--primary-bright)', fontFamily: 'var(--font-mono)' }}>98%</div>
          <span style={{ fontSize: '11px', color: 'var(--success)' }}>Intervalo entre veículos uniforme</span>
        </div>

        <div className="dashboard-card">
          <small style={{ color: 'var(--text-secondary)' }}>Disponibilidade de Frota</small>
          <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--success)', fontFamily: 'var(--font-mono)' }}>96%</div>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>3 de 3 veículos disponíveis</span>
        </div>

        <div className="dashboard-card">
          <small style={{ color: 'var(--text-secondary)' }}>Conformidade do Trajeto</small>
          <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>92%</div>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Aderência aos pontos de parada</span>
        </div>
      </div>
    </div>
  )
}
