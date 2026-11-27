import { useState } from 'react'
import { Layers3, Map as MapIcon, Maximize2, Minimize2 } from 'lucide-react'
import CityBanner from '../components/layout/CityBanner'
import MetricCard from '../components/dashboard/MetricCard'
import MobilityPanel from '../components/dashboard/MobilityPanel'
import VehicleList from '../components/dashboard/VehicleList'
import IncidentPanel from '../components/dashboard/IncidentPanel'
import BottomMetrics from '../components/dashboard/BottomMetrics'
import DigitalTwinMap from '../components/map/DigitalTwinMap'
import StreetMap from '../components/map/StreetMap'
import { fleet, stops } from '../route'

export default function OperationView({ 
  snapshot, 
  positions, 
  alerts, 
  selected, 
  onSelectVehicle, 
  now,
  onOpenNewIncident,
  onOpenAlerts
}) {
  const [mapMode, setMapMode] = useState('3d') // '3d' or 'street'
  const [isMapFullscreen, setIsMapFullscreen] = useState(false)

  const recentCount = positions.filter(p => now - p.timestamp <= 30).length
  const formatTime = (ts) => {
    if (!ts) return 'Aguardando'
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Manaus',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(ts * 1000))
  }

  return (
    <div className="page-content" style={{ padding: '16px 24px' }}>
      {/* 03: Banner de Manaus */}
      <CityBanner />

      {/* 04, 05, 06: Indicadores Superiores (Frota, Telemetria, Ocorrências) */}
      <MetricCard 
        fleetCount={fleet.length} 
        recentCount={recentCount} 
        alertsCount={alerts.length} 
      />

      {/* 07, 08, 09, 10: Painel Central Triplo */}
      <div className="main-dashboard-grid">
        {/* 07: Mobilidade / Transporte Público */}
        <MobilityPanel />

        {/* 08: Digital Twin / Mapa 3D */}
        <div className={`dashboard-card center-map-card ${isMapFullscreen ? 'map-fullscreen-overlay' : ''}`}>
          <div className="map-header-bar">
            <div className="map-header-left">
              <span className="corridor-tag">
                <span className="dot" style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--success)' }} />
                CORREDOR NORTE–CENTRO
              </span>
              <h3>Mapa da frota</h3>
            </div>

            <div className="map-controls-group">
              <div className="segmented-btn-group">
                <button 
                  className={`segmented-btn ${mapMode === '3d' ? 'active' : ''}`}
                  onClick={() => setMapMode('3d')}
                  title="Visualização Digital Twin 3D"
                >
                  <Layers3 size={14} /> 3D
                </button>
                <button 
                  className={`segmented-btn ${mapMode === 'street' ? 'active' : ''}`}
                  onClick={() => setMapMode('street')}
                  title="Visualização Cartográfica 2D"
                >
                  <MapIcon size={14} /> Mapa de ruas
                </button>
              </div>

              <button 
                className="map-icon-btn"
                onClick={() => setIsMapFullscreen(!isMapFullscreen)}
                title={isMapFullscreen ? "Sair da tela cheia do mapa" : "Expandir mapa"}
              >
                {isMapFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              </button>
            </div>
          </div>

          <div className="map-canvas-container">
            {mapMode === '3d' ? (
              <>
                <DigitalTwinMap 
                  positions={positions} 
                  selected={selected} 
                  onSelect={onSelectVehicle} 
                  currentTime={now}
                />
                <div className="map-floating-overlay-tag">
                  <Layers3 size={13} />
                  <span>Maquete 3D · arraste para girar</span>
                </div>
              </>
            ) : (
              <StreetMap 
                positions={positions} 
                alerts={alerts} 
                selected={selected} 
                onSelect={onSelectVehicle} 
                stop={stops[6]}
              />
            )}
          </div>

          <div className="map-footer-bar">
            <div className="map-vehicle-chips">
              {fleet.map(bus => (
                <span 
                  key={bus.id} 
                  className="vehicle-chip"
                  onClick={() => onSelectVehicle(bus.id)}
                  style={{
                    borderColor: selected === bus.id ? 'var(--primary-bright)' : 'var(--border)',
                    boxShadow: selected === bus.id ? '0 0 8px rgba(0,200,255,0.4)' : 'none',
                    whiteSpace: 'nowrap',
                    flexShrink: 0
                  }}
                >
                  <span className="chip-dot" style={{ background: bus.color || 'var(--accent)' }} />
                  {bus.id}
                </span>
              ))}
            </div>

            <div style={{ color: 'var(--text-secondary)', fontSize: '11px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Trajeto demonstrativo · Cidade Nova → Djalma Batista → Constantino Nery → Centro
            </div>

            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent)', whiteSpace: 'nowrap', marginLeft: 'auto' }}>
              {snapshot.fetched_at ? `Consulta às ${formatTime(snapshot.fetched_at)}` : 'Aguardando telemetria'}
            </div>
          </div>
        </div>

        {/* 09, 10: Veículos e Ocorrências */}
        <div className="right-side-panel">
          <VehicleList 
            positions={positions} 
            selected={selected} 
            onSelect={onSelectVehicle} 
            now={now}
          />
          <IncidentPanel 
            alerts={alerts} 
            onOpenNewIncident={onOpenNewIncident}
          />
        </div>
      </div>

      {/* 11, 12, 13, 14, 15: Painéis Analíticos Inferiores */}
      <BottomMetrics onOpenAlerts={onOpenAlerts} />
    </div>
  )
}
