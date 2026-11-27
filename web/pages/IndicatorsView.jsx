import { BarChart3, TrendingUp, Users, Clock } from 'lucide-react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'

const hourlyDemand = [
  { hour: '05h', pax: 1400 },
  { hour: '06h', pax: 4800 },
  { hour: '07h', pax: 7200 },
  { hour: '08h', pax: 6100 },
  { hour: '09h', pax: 4200 },
  { hour: '10h', pax: 3800 },
  { hour: '11h', pax: 4100 },
  { hour: '12h', pax: 5300 },
]

export default function IndicatorsView() {
  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><BarChart3 size={24} style={{ color: 'var(--accent)' }} /> Indicadores Analíticos</h2>
          <p>Métricas operacionais, passageiros transportados e análise de demanda horária</p>
        </div>
      </div>

      <div className="dashboard-card" style={{ height: '340px', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '15px', marginBottom: '14px' }}>Demanda Horária de Passageiros (Corredor Norte–Centro)</h3>
        <ResponsiveContainer width="100%" height="85%">
          <BarChart data={hourlyDemand}>
            <CartesianGrid stroke="#18577F" strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="hour" stroke="#94ABC2" fontSize={11} />
            <YAxis stroke="#94ABC2" fontSize={11} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#061526', 
                border: '1px solid #18577F', 
                borderRadius: '6px',
                color: '#fff' 
              }} 
            />
            <Bar dataKey="pax" fill="#00C8FF" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
