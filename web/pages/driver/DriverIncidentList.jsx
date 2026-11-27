import { useState } from 'react'
import { Plus, AlertTriangle, ShieldCheck, CheckCircle2, MapPin, Eye, Clock, Filter, Radio } from 'lucide-react'
import { kinds } from '../../route'

export default function DriverIncidentList({ alerts = [], onNavigate }) {
  const [filter, setFilter] = useState('all') // all, critical, warning, resolved
  const [readAlerts, setReadAlerts] = useState([])

  const defaultMockNotices = [
    {
      id: 'A-101',
      category: 'bloqueio',
      categoryLabel: 'Interdição parcial na via',
      severity: 'critical',
      location: 'Av. Constantino Nery (próximo à Parada Flores)',
      source: 'Central de operações',
      timeAgo: 'há 8 min',
      description: 'Obras emergenciais na pista da direita. Faixa exclusiva liberada para o transporte coletivo.',
      line: 'Linha UT-01',
    },
    {
      id: 'A-102',
      category: 'congestionamento',
      categoryLabel: 'Congestionamento no corredor',
      severity: 'warning',
      location: 'Trecho Centro ➔ Praça da Matriz',
      source: 'Veículo UT-102',
      timeAgo: 'há 21 min',
      description: 'Tráfego lento em razão de chuva passageira. Velocidade média reduzida para 14 km/h.',
      line: 'Linha UT-01',
    },
    {
      id: 'A-103',
      category: 'comunicado',
      categoryLabel: 'Atualização de horário da escala',
      severity: 'info',
      location: 'Terminal 3 (Cidade Nova)',
      source: 'Administração Operacional',
      timeAgo: 'há 35 min',
      description: 'Intervalo entre viagens ajustado para 8 minutos no pico da tarde.',
      line: 'Todas as linhas',
    },
    {
      id: 'A-104',
      category: 'normalizacao',
      categoryLabel: 'Fluxo normalizado no corredor',
      severity: 'success',
      location: 'Av. Djalma Batista',
      source: 'Veículo UT-103',
      timeAgo: 'há 1 h',
      description: 'Veículo avariado retirado da pista. Faixas totalmente liberadas.',
      line: 'Linha UT-01',
    },
  ]

  // Combine real backend alerts with notices
  const backendFormatted = (alerts || []).map(a => ({
    id: String(a.id || a.timestamp),
    category: a.kind || 'alerta',
    categoryLabel: kinds[a.kind] || 'Alerta Operacional',
    severity: a.kind === 'collision' ? 'critical' : 'warning',
    location: 'Corredor Norte–Centro',
    source: a.vehicle ? `Veículo ${a.vehicle}` : 'Central de Operações',
    timeAgo: 'Recentemente',
    description: a.note || 'Ocorrência reportada no corredor.',
    line: 'Linha UT-01',
  }))

  const allItems = [...backendFormatted, ...defaultMockNotices]

  const filteredItems = allItems.filter(item => {
    if (filter === 'critical') return item.severity === 'critical'
    if (filter === 'warning') return item.severity === 'warning'
    if (filter === 'resolved') return item.severity === 'success'
    return true
  })

  function toggleMarkAsRead(id) {
    if (readAlerts.includes(id)) {
      setReadAlerts(readAlerts.filter(i => i !== id))
    } else {
      setReadAlerts([...readAlerts, id])
    }
  }

  return (
    <div className="driver-container">
      {/* Header with Title and Report Shortcut */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div>
          <span className="driver-eyebrow">COMUNICAÇÃO OPERACIONAL</span>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#F4F8FC', margin: 0 }}>
            Avisos da Operação
          </h2>
          <span style={{ fontSize: '11px', color: '#A4BCD1' }}>
            Ocorrências na via e comunicados da central em tempo real
          </span>
        </div>

        <button 
          className="driver-action-btn btn-danger"
          onClick={() => onNavigate('/motorista/ocorrencias/nova')}
          style={{ padding: '8px 12px', fontSize: '12px', flexShrink: 0 }}
        >
          <Plus size={15} />
          <span>Reportar</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="driver-filter-tabs-row">
        {[
          { id: 'all', label: 'Todos' },
          { id: 'critical', label: 'Críticos' },
          { id: 'warning', label: 'Atenção' },
          { id: 'resolved', label: 'Resolvidos' },
        ].map(f => (
          <button
            key={f.id}
            className={`driver-filter-tab-btn ${filter === f.id ? 'active' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Notices List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
        {filteredItems.map(item => {
          const isRead = readAlerts.includes(item.id)
          let severityColor = '#00D9FF'
          let severityBg = 'rgba(0, 217, 255, 0.12)'
          if (item.severity === 'critical') {
            severityColor = '#FF4D62'
            severityBg = 'rgba(255, 77, 98, 0.15)'
          } else if (item.severity === 'warning') {
            severityColor = '#FFCA55'
            severityBg = 'rgba(255, 202, 85, 0.15)'
          } else if (item.severity === 'success') {
            severityColor = '#72E34B'
            severityBg = 'rgba(114, 227, 75, 0.15)'
          }

          return (
            <div 
              key={item.id} 
              className={`driver-card driver-notice-card ${isRead ? 'notice-read' : ''}`}
              style={{ borderLeft: `4px solid ${severityColor}` }}
            >
              {/* Category & Time */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                <span 
                  className="notice-category-badge"
                  style={{ backgroundColor: severityBg, color: severityColor }}
                >
                  {item.categoryLabel}
                </span>

                <span style={{ fontSize: '11px', color: '#A4BCD1', fontWeight: 600 }}>
                  {item.timeAgo}
                </span>
              </div>

              {/* Location */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', fontWeight: 800, color: '#F4F8FC', marginBottom: '4px' }}>
                <MapPin size={14} color="#00D9FF" />
                <span>{item.location}</span>
              </div>

              {/* Description */}
              <p style={{ fontSize: '12px', color: '#A4BCD1', lineHeight: 1.4, margin: '4px 0 8px 0' }}>
                {item.description}
              </p>

              {/* Source & Actions */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid rgba(50, 103, 137, 0.4)', fontSize: '11px' }}>
                <span style={{ color: '#68849D' }}>
                  Origem: <strong style={{ color: '#F4F8FC' }}>{item.source}</strong>
                </span>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    className="notice-link-btn"
                    onClick={() => onNavigate('/motorista/navegacao')}
                  >
                    Ver no mapa
                  </button>
                  <button 
                    className="notice-link-btn"
                    onClick={() => toggleMarkAsRead(item.id)}
                  >
                    {isRead ? 'Lido ✓' : 'Marcar lido'}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
