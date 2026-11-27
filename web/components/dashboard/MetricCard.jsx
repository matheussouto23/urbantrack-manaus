import { Bus, Radio, TriangleAlert } from 'lucide-react'

export default function MetricCard({ fleetCount = 3, recentCount = 3, alertsCount = 0 }) {
  return (
    <div className="top-metrics-grid">
      {/* 01: Frota Cadastrada */}
      <div className="dashboard-card metric-card-top">
        <Bus className="metric-bg-icon" size={130} />
        <div className="metric-icon-box">
          <Bus size={26} />
        </div>
        <div className="metric-content">
          <span className="metric-title">Frota cadastrada</span>
          <span className="metric-value">{String(fleetCount).padStart(2, '0')}</span>
          <span className="metric-detail">Veículos de teste</span>
        </div>
      </div>

      {/* 02: Posições Recentes */}
      <div className="dashboard-card metric-card-top">
        <Radio className="metric-bg-icon" size={130} />
        <div className="metric-icon-box radar">
          <Radio size={26} />
        </div>
        <div className="metric-content">
          <span className="metric-title">Posições recentes</span>
          <span className="metric-value">{String(recentCount).padStart(2, '0')}</span>
          <span className="metric-detail">Recebidas nos últimos 30 s</span>
        </div>
      </div>

      {/* 03: Ocorrências */}
      <div className="dashboard-card metric-card-top">
        <TriangleAlert className="metric-bg-icon" size={130} />
        <div className="metric-icon-box alert">
          <TriangleAlert size={26} />
        </div>
        <div className="metric-content">
          <span className="metric-title">Ocorrências</span>
          <span className="metric-value">{String(alertsCount).padStart(2, '0')}</span>
          <span className="metric-detail">Nas últimas 24 horas</span>
        </div>
      </div>
    </div>
  )
}
