import { Share2, TrendingUp } from 'lucide-react'
import { ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, XAxis, Tooltip } from 'recharts'

const donutData = [
  { name: 'Em operação', value: 72, color: '#0878D1' },
  { name: 'Em deslocamento', value: 15, color: '#00C8FF' },
  { name: 'Em espera', value: 8, color: '#83E85A' },
  { name: 'Indisponível', value: 5, color: '#103654' },
]

const flowData = [
  { time: '06h', flow: 95 },
  { time: '07h', flow: 185 },
  { time: '08h', flow: 160 },
  { time: '09h', flow: 250 },
  { time: '10h', flow: 195 },
]

export default function MobilityPanel() {
  return (
    <div className="dashboard-card mobility-panel">
      {/* Panel Title */}
      <div className="panel-header-standard">
        <div className="panel-title">
          <Share2 size={16} className="panel-title-icon" />
          <span>Mobilidade / Transporte Público</span>
        </div>
      </div>

      {/* Donut section */}
      <div className="donut-stats-wrapper">
        <div className="donut-chart-box">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={donutData}
                innerRadius={38}
                outerRadius={54}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
              >
                {donutData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="donut-center-label">
            <span className="percentage">72%</span>
            <span className="caption">Operação</span>
          </div>
        </div>

        <div className="donut-legend">
          {donutData.map(item => (
            <div className="donut-legend-item" key={item.name}>
              <div className="donut-legend-label">
                <span className="donut-legend-dot" style={{ backgroundColor: item.color }} />
                <span>{item.name}</span>
              </div>
              <span className="donut-legend-val">{item.value}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Flow Chart section */}
      <div className="flow-chart-section">
        <h4>Fluxo no corredor</h4>
        <div className="flow-chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={flowData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="flowGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00C8FF" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#00C8FF" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="time" 
                stroke="#68849D" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#061526', 
                  border: '1px solid #18577F', 
                  borderRadius: '6px',
                  fontSize: '11px',
                  color: '#F1F6FC'
                }} 
              />
              <Area 
                type="monotone" 
                dataKey="flow" 
                stroke="#00C8FF" 
                strokeWidth={2} 
                fillOpacity={1} 
                fill="url(#flowGrad)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Regularity section */}
      <div className="regularity-section">
        <h4>Índice de regularidade</h4>
        <div className="regularity-display">
          <div className="regularity-val-group">
            <TrendingUp size={22} className="regularity-icon" />
            <span className="regularity-number">98,4%</span>
          </div>
          <span className="regularity-delta">
            ▲ +1,7 p.p.
          </span>
        </div>
        <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>
          vs. dia anterior
        </div>
        <p className="disclaimer-text">Valores ilustrativos da referência.</p>
      </div>
    </div>
  )
}
