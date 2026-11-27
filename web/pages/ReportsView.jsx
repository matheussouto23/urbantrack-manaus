import { FileText, Download, Calendar } from 'lucide-react'

export default function ReportsView({ positions, alerts }) {
  function downloadReport() {
    const reportData = {
      title: 'Relatório Operacional de Mobilidade - UrbanTrack Manaus',
      generatedAt: new Date().toISOString(),
      activeFleetCount: positions.length,
      alertsCount: alerts.length,
      positions,
      alerts,
    }
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `relatorio-urbantrack-manaus-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><FileText size={24} style={{ color: 'var(--accent)' }} /> Relatórios Operacionais</h2>
          <p>Exportação de telemetrias, histórico de viagens e indicadores para auditoria</p>
        </div>
        <button className="btn-primary" onClick={downloadReport}>
          <Download size={14} /> Baixar Relatório Completo (JSON)
        </button>
      </div>

      <div className="dashboard-card">
        <h3 style={{ fontSize: '15px', marginBottom: '8px' }}>Sumário Consolidado</h3>
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
          Este módulo consolida as transmissões telemétricas da linha UT-01 (Cidade Nova a Centro) registradas no banco de dados local.
        </p>
      </div>
    </div>
  )
}
