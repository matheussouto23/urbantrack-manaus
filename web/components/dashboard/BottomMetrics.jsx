import { 
  BarChart3, Target, Activity, Bus, Bell, 
  ChevronRight, AlertTriangle, Info, AlertOctagon,
  Users, Gauge, Clock, ShieldCheck
} from 'lucide-react'
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

export default function BottomMetrics({ onOpenAlerts }) {
  const qualityGaugeData = [
    { name: 'Qualidade', value: 94, color: '#22E1E6' },
    { name: 'Restante', value: 6, color: '#0A2138' },
  ]

  return (
    <div className="bottom-metrics-grid">
      {/* CARD 1: Indicadores da operação */}
      <div className="dashboard-card bottom-card">
        <div className="bottom-card-header">
          <BarChart3 size={15} />
          <span>Indicadores da operação</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div className="stat-item-row">
            <div className="stat-item-left">
              <Bus size={14} />
              <span>Viagens realizadas</span>
            </div>
            <div className="stat-item-val">
              <strong>120</strong>
              <span className="stat-delta positive">▲ +4,3%</span>
            </div>
          </div>

          <div className="stat-item-row">
            <div className="stat-item-left">
              <Clock size={14} />
              <span>Tempo médio de viagem</span>
            </div>
            <div className="stat-item-val">
              <strong>32 min</strong>
              <span className="stat-delta positive">▼ -6,7%</span>
            </div>
          </div>

          <div className="stat-item-row">
            <div className="stat-item-left">
              <ShieldCheck size={14} />
              <span>Cumprimento da rota</span>
            </div>
            <div className="stat-item-val">
              <strong>99,8%</strong>
              <span className="stat-delta positive">▲ +0,9 p.p.</span>
            </div>
          </div>
        </div>
      </div>

      {/* CARD 2: Qualidade operacional */}
      <div className="dashboard-card bottom-card">
        <div className="bottom-card-header">
          <Target size={15} />
          <span>Qualidade operacional</span>
        </div>

        <div className="quality-gauge-layout">
          <div className="quality-donut-box">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={qualityGaugeData}
                  innerRadius={24}
                  outerRadius={34}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="value"
                  stroke="none"
                >
                  <Cell fill="#00C8FF" />
                  <Cell fill="#061526" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span className="gauge-pct">94%</span>
              <span style={{ fontSize: '7px', color: 'var(--text-secondary)' }}>Qualidade</span>
            </div>
          </div>

          <div className="quality-metrics-list">
            <div className="quality-metric-item">
              <span>● Pontualidade</span>
              <strong>94%</strong>
            </div>
            <div className="quality-metric-item">
              <span>● Regularidade</span>
              <strong>98%</strong>
            </div>
            <div className="quality-metric-item">
              <span>● Disponibilidade</span>
              <strong>96%</strong>
            </div>
            <div className="quality-metric-item">
              <span>● Conformidade</span>
              <strong>92%</strong>
            </div>
          </div>
        </div>
      </div>

      {/* CARD 3: Densidade da operação */}
      <div className="dashboard-card bottom-card">
        <div className="bottom-card-header">
          <Activity size={15} />
          <span>Densidade da operação</span>
        </div>

        <div className="density-heatmap-container">
          <div className="density-visual-canvas" title="Concentração de veículos e eventos no corredor">
            {/* Visual simulation of geographic contour heat map in Manaus */}
            <svg width="100%" height="100%" viewBox="0 0 140 80" preserveAspectRatio="none">
              <path d="M 10 50 Q 50 10 90 40 T 130 30" fill="none" stroke="#061526" strokeWidth="20" opacity="0.4" />
              <ellipse cx="70" cy="40" rx="55" ry="32" fill="#0878D1" opacity="0.45" />
              <ellipse cx="68" cy="38" rx="38" ry="22" fill="#00C8FF" opacity="0.65" />
              <ellipse cx="65" cy="36" rx="20" ry="12" fill="#22E1E6" opacity="0.85" />
              <ellipse cx="64" cy="35" rx="8" ry="5" fill="#FACC55" opacity="0.95" />
            </svg>
          </div>

          <div className="density-legend-col">
            <div className="density-legend-row">
              <span className="density-color-box" style={{ background: '#22E1E6' }} />
              <span>Muito alta</span>
            </div>
            <div className="density-legend-row">
              <span className="density-color-box" style={{ background: '#00C8FF' }} />
              <span>Alta</span>
            </div>
            <div className="density-legend-row">
              <span className="density-color-box" style={{ background: '#0878D1' }} />
              <span>Média</span>
            </div>
            <div className="density-legend-row">
              <span className="density-color-box" style={{ background: '#83E85A' }} />
              <span>Baixa</span>
            </div>
            <div className="density-legend-row">
              <span className="density-color-box" style={{ background: '#061526', border: '1px solid #18577F' }} />
              <span>Muito baixa</span>
            </div>
          </div>
        </div>
      </div>

      {/* CARD 4: Indicadores de mobilidade */}
      <div className="dashboard-card bottom-card">
        <div className="bottom-card-header">
          <Bus size={15} />
          <span>Indicadores de mobilidade</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div className="stat-item-row">
            <div className="stat-item-left">
              <Users size={14} />
              <span>Demanda no corredor</span>
            </div>
            <div className="stat-item-val">
              <strong>21,7 mil</strong>
              <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>pass./dia</span>
            </div>
          </div>

          <div className="stat-item-row">
            <div className="stat-item-left">
              <Users size={14} />
              <span>Passageiros na rota</span>
            </div>
            <div className="stat-item-val">
              <strong>1.845</strong>
              <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>(agora)</span>
            </div>
          </div>

          <div className="stat-item-row">
            <div className="stat-item-left">
              <Gauge size={14} />
              <span>Velocidade média</span>
            </div>
            <div className="stat-item-val">
              <strong>24 km/h</strong>
            </div>
          </div>

          <div className="stat-item-row">
            <div className="stat-item-left">
              <Clock size={14} />
              <span>Variação de tempo</span>
            </div>
            <div className="stat-item-val">
              <strong style={{ color: 'var(--success)' }}>-8,2%</strong>
              <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>(vs. média)</span>
            </div>
          </div>
        </div>
      </div>

      {/* CARD 5: Alertas e monitoramento */}
      <div className="dashboard-card bottom-card">
        <div className="bottom-card-header">
          <Bell size={15} />
          <span>Alertas e monitoramento</span>
        </div>

        <div className="alerts-list-group">
          <div className="alert-row-btn" onClick={onOpenAlerts} role="button" tabIndex={0}>
            <div className="alert-row-left">
              <AlertOctagon size={14} className="alert-icon critical" />
              <span>0 alertas críticos</span>
            </div>
            <ChevronRight size={13} style={{ color: 'var(--text-secondary)' }} />
          </div>

          <div className="alert-row-btn" onClick={onOpenAlerts} role="button" tabIndex={0}>
            <div className="alert-row-left">
              <AlertTriangle size={14} className="alert-icon warning" />
              <span>2 alertas de atenção</span>
            </div>
            <ChevronRight size={13} style={{ color: 'var(--text-secondary)' }} />
          </div>

          <div className="alert-row-btn" onClick={onOpenAlerts} role="button" tabIndex={0}>
            <div className="alert-row-left">
              <Info size={14} className="alert-icon info" />
              <span>1 alerta informativo</span>
            </div>
            <ChevronRight size={13} style={{ color: 'var(--text-secondary)' }} />
          </div>
        </div>
      </div>
    </div>
  )
}
