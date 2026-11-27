import { useState, useRef, useEffect } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { 
  LocateFixed, 
  Layers, 
  Plus, 
  Minus, 
  Maximize2, 
  Compass, 
  BusFront, 
  TriangleAlert, 
  ShieldCheck, 
  AlertTriangle,
  Radio,
  Clock,
  Gauge,
  Navigation as NavIcon
} from 'lucide-react'
import { path, stops, fleet, project } from '../../route'

export default function DriverNavigation({ currentDriver, positions = [], alerts = [] }) {
  const mapRef = useRef(null)
  const mapInstance = useRef(null)
  const vehicleMarkerRef = useRef(null)
  const othersLayerRef = useRef(null)
  const alertsLayerRef = useRef(null)

  const [drivingMode, setDrivingMode] = useState(false)
  const [showLayersModal, setShowLayersModal] = useState(false)
  const [layersConfig, setLayersConfig] = useState({
    route: true,
    stops: true,
    others: true,
    alerts: true,
  })

  const pos = positions.find(p => p.vehicle === (currentDriver?.vehicle || 'UT-101'))
  const currentCoords = pos ? [pos.latitude, pos.longitude] : stops[3].coords

  // Compute off-route deviation
  const projection = project(currentCoords)
  const isOffRoute = projection.deviation > 180

  useEffect(() => {
    if (!mapRef.current) return

    // 1. Initialize Map
    const map = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: false,
    })
    mapInstance.current = map

    // 2. Watermark-free, API-key-free Dark Cartography Tiles
    // Standard OpenStreetMap with CSS dark night-mode filter
    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      subdomains: ['a', 'b', 'c'],
      className: 'driver-dark-tiles',
    }).addTo(map)

    // Graceful error handler to ensure zero broken UI
    tileLayer.on('tileerror', () => {
      // Map stays functional with vector overlays
    })

    // 3. Luminous Cyan Route Polyline
    L.polyline(path, {
      color: '#00D9FF',
      weight: 6,
      opacity: 0.95,
      lineCap: 'round',
      lineJoin: 'round',
      className: 'driver-luminous-route',
    }).addTo(map)

    // Initial center on current coordinates
    map.setView(currentCoords, 15)

    // 4. Stops Markers
    stops.forEach((st, idx) => {
      const isTerminal = idx === 0 || idx === stops.length - 1
      const stopIcon = L.divIcon({
        className: 'driver-stop-marker',
        html: `
          <div class="driver-stop-node ${isTerminal ? 'terminal' : ''}">
            <div class="driver-stop-core"></div>
          </div>
        `,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      })

      L.marker(st.coords, { icon: stopIcon })
        .bindTooltip(st.name, {
          permanent: false,
          direction: 'top',
          className: 'driver-map-tooltip',
        })
        .addTo(map)
    })

    // 5. Driver's Own Bus Pin with Glowing Cyan Halo
    const ownBusIcon = L.divIcon({
      className: 'driver-own-bus-marker',
      html: `
        <div class="driver-own-pin-wrap">
          <div class="own-pin-halo"></div>
          <div class="own-pin-core">
            <span class="own-pin-icon">🚍</span>
          </div>
        </div>
      `,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
    })

    vehicleMarkerRef.current = L.marker(currentCoords, {
      icon: ownBusIcon,
      zIndexOffset: 1200,
    }).addTo(map)

    // 6. Other Vehicles Layer
    othersLayerRef.current = L.layerGroup().addTo(map)

    // 7. Incidents / Alerts Layer
    alertsLayerRef.current = L.layerGroup().addTo(map)

    // Resize observer
    const timer = setTimeout(() => map.invalidateSize(), 150)
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(mapRef.current)

    return () => {
      clearTimeout(timer)
      observer.disconnect()
      map.remove()
    }
  }, [])

  // Update dynamic vehicle markers
  useEffect(() => {
    if (vehicleMarkerRef.current && pos) {
      vehicleMarkerRef.current.setLatLng([pos.latitude, pos.longitude])
    }

    // Render other buses
    const othersLayer = othersLayerRef.current
    if (othersLayer && layersConfig.others) {
      othersLayer.clearLayers()

      positions
        .filter(p => p.vehicle !== (currentDriver?.vehicle || 'UT-101'))
        .forEach(otherPos => {
          const otherIcon = L.divIcon({
            className: 'driver-other-bus-marker',
            html: `
              <div class="other-bus-pill">
                <span>🚍 ${otherPos.vehicle}</span>
              </div>
            `,
            iconSize: [68, 22],
            iconAnchor: [34, 11],
          })

          L.marker([otherPos.latitude, otherPos.longitude], {
            icon: otherIcon,
            zIndexOffset: 800,
          }).addTo(othersLayer)
        })
    }
  }, [positions, pos, currentDriver, layersConfig.others])

  // Center on Vehicle
  function handleCenter() {
    if (mapInstance.current) {
      mapInstance.current.setView(currentCoords, 16, { animate: true })
    }
  }

  // Zoom controls
  function handleZoomIn() {
    mapInstance.current?.zoomIn()
  }

  function handleZoomOut() {
    mapInstance.current?.zoomOut()
  }

  return (
    <div className={`driver-navigation-container ${drivingMode ? 'driving-mode-active' : ''}`}>
      {/* Fullscreen Map Canvas */}
      <div ref={mapRef} className="driver-leaflet-canvas" />

      {/* Floating Map Controls (Right Side) */}
      <div className="driver-map-controls-panel">
        <button 
          className="driver-map-ctrl-btn" 
          onClick={handleCenter}
          title="Centralizar no meu ônibus"
          aria-label="Centralizar"
        >
          <LocateFixed size={20} />
        </button>

        <button 
          className="driver-map-ctrl-btn" 
          onClick={() => setShowLayersModal(!showLayersModal)}
          title="Camadas do mapa"
          aria-label="Camadas"
        >
          <Layers size={20} />
        </button>

        <button 
          className="driver-map-ctrl-btn" 
          onClick={handleZoomIn}
          title="Aproximar mapa"
          aria-label="Zoom +"
        >
          <Plus size={20} />
        </button>

        <button 
          className="driver-map-ctrl-btn" 
          onClick={handleZoomOut}
          title="Afastar mapa"
          aria-label="Zoom -"
        >
          <Minus size={20} />
        </button>

        <button 
          className={`driver-map-ctrl-btn ${drivingMode ? 'active' : ''}`} 
          onClick={() => setDrivingMode(!drivingMode)}
          title={drivingMode ? 'Sair do Modo Condução' : 'Ativar Modo Condução'}
          aria-label="Modo Condução"
        >
          <Compass size={20} />
        </button>
      </div>

      {/* Route Deviation Banner */}
      {isOffRoute && (
        <div className="driver-route-deviation-banner">
          <AlertTriangle size={18} color="#FF4D62" />
          <div style={{ flex: 1 }}>
            <strong>Possível desvio de rota</strong>
            <p>O veículo está a {Math.round(projection.deviation)}m fora do trajeto oficial cadastrado.</p>
          </div>
        </div>
      )}

      {/* Floating HUD Bottom Card: Next Stop & Telemetry */}
      <div className="driver-nav-hud-card">
        {/* Next Stop Header */}
        <div className="hud-stop-header">
          <div>
            <span className="hud-eyebrow">Próxima Parada (Sequência 4/12)</span>
            <h3 className="hud-stop-name">Parada Adrianópolis</h3>
            <span className="hud-stop-avenue">Av. Djalma Batista · Faixa Exclusiva</span>
          </div>

          <div className="hud-eta-badge">
            <span className="eta-min">2 min</span>
            <span className="eta-dist">650 m</span>
          </div>
        </div>

        {/* 3 Metric Operational Cells */}
        <div className="hud-metrics-row">
          <div className="hud-metric-cell">
            <span className="hud-cell-label">Velocidade</span>
            <strong className="hud-cell-val" style={{ color: '#00D9FF' }}>32 km/h</strong>
          </div>

          <div className="hud-metric-divider" />

          <div className="hud-metric-cell">
            <span className="hud-cell-label">Chegada Centro</span>
            <strong className="hud-cell-val">10:52</strong>
          </div>

          <div className="hud-metric-divider" />

          <div className="hud-metric-cell">
            <span className="hud-cell-label">Paradas</span>
            <strong className="hud-cell-val">4 / 12</strong>
          </div>
        </div>
      </div>

      {/* Layers Selector Modal */}
      {showLayersModal && (
        <div className="driver-modal-backdrop" onClick={() => setShowLayersModal(false)}>
          <div className="driver-modal-card" onClick={e => e.stopPropagation()}>
            <h3 style={{ color: '#F4F8FC', fontSize: '16px', fontWeight: 800, marginBottom: '12px' }}>
              Camadas do Mapa
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <label className="driver-checkbox-row">
                <input 
                  type="checkbox" 
                  checked={layersConfig.route} 
                  onChange={e => setLayersConfig({ ...layersConfig, route: e.target.checked })} 
                />
                <span>Itinerário da viagem (Corredor Norte–Centro)</span>
              </label>

              <label className="driver-checkbox-row">
                <input 
                  type="checkbox" 
                  checked={layersConfig.stops} 
                  onChange={e => setLayersConfig({ ...layersConfig, stops: e.target.checked })} 
                />
                <span>Pontos de parada e estações</span>
              </label>

              <label className="driver-checkbox-row">
                <input 
                  type="checkbox" 
                  checked={layersConfig.others} 
                  onChange={e => setLayersConfig({ ...layersConfig, others: e.target.checked })} 
                />
                <span>Outros veículos em trânsito (UT-102, UT-103)</span>
              </label>

              <label className="driver-checkbox-row">
                <input 
                  type="checkbox" 
                  checked={layersConfig.alerts} 
                  onChange={e => setLayersConfig({ ...layersConfig, alerts: e.target.checked })} 
                />
                <span>Ocorrências e incidentes na via</span>
              </label>
            </div>

            <button 
              className="driver-primary-button" 
              onClick={() => setShowLayersModal(false)}
              style={{ marginTop: '16px', minHeight: '44px' }}
            >
              Aplicar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
