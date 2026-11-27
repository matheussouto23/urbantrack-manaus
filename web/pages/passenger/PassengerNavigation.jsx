import { useState, useRef, useEffect } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { 
  ArrowLeft,
  LocateFixed, 
  Layers, 
  Plus, 
  Minus, 
  Compass, 
  BusFront, 
  AlertTriangle,
  Clock,
  Gauge,
  MapPin,
  Eye,
  CheckCircle2,
  Navigation as NavIcon
} from 'lucide-react'
import { path, stops, fleet, project, estimate } from '../../route'

export default function PassengerNavigation({ positions = [], alerts = [], now = Math.floor(Date.now() / 1000), onNavigate }) {
  const mapRef = useRef(null)
  const mapInstance = useRef(null)
  const busesLayerRef = useRef(null)
  const stopsLayerRef = useRef(null)
  const alertsLayerRef = useRef(null)

  const [selectedBusId, setSelectedBusId] = useState('UT-101')
  const [followMode, setFollowMode] = useState(true)
  const [showLayersModal, setShowLayersModal] = useState(false)
  const [layersConfig, setLayersConfig] = useState({
    route: true,
    stops: true,
    buses: true,
    alerts: true,
  })

  // Selected vehicle & telemetry
  const selectedVehicle = fleet.find(b => b.id === selectedBusId) || fleet[0]
  const currentPos = positions.find(p => p.vehicle === selectedBusId) || {
    vehicle: selectedBusId,
    latitude: -3.078,
    longitude: -60.038,
    timestamp: now,
  }
  const currentCoords = [currentPos.latitude, currentPos.longitude]

  // Calculate ETA to destination (Teatro Amazonas / stop 6)
  const destStop = stops[stops.length - 1]
  const calculatedEta = currentPos ? estimate(currentPos, destStop, now) : 6
  const etaDisplay = calculatedEta !== null ? calculatedEta : 6

  // Projection / progress
  const projection = project(currentCoords)

  useEffect(() => {
    if (!mapRef.current) return

    // 1. Initialize Map
    const map = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: false,
    })
    mapInstance.current = map

    // 2. High-Tech Dark Cartography Tiles (OpenStreetMap with night filter - zero API key requirement)
    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      subdomains: ['a', 'b', 'c'],
      className: 'driver-dark-tiles',
    }).addTo(map)

    tileLayer.on('tileerror', () => {})

    // 3. Luminous Cyan Route Polyline
    L.polyline(path, {
      color: '#00D9FF',
      weight: 6,
      opacity: 0.95,
      lineCap: 'round',
      lineJoin: 'round',
      className: 'driver-luminous-route',
    }).addTo(map)

    // 4. District Labels on Map (Manaus Landmarks)
    const districts = [
      { name: 'CIDADE NOVA', coords: [-3.033, -60.015] },
      { name: 'ALEIXO', coords: [-3.085, -59.950] },
      { name: 'ADRIANÓPOLIS', coords: [-3.120, -59.950] },
      { name: 'CENTRO', coords: [-3.136, -60.024], isCentro: true },
    ]

    districts.forEach(d => {
      const labelIcon = L.divIcon({
        className: 'map-district-label',
        html: `
          <div class="district-pill dark-pill ${d.isCentro ? 'centro-pill' : ''}">
            ${d.isCentro ? '<span class="centro-icon">🏛️</span>' : ''}
            <span>${d.name}</span>
          </div>
        `,
        iconSize: [95, 24],
        iconAnchor: [47, 12],
      })
      L.marker(d.coords, { icon: labelIcon, interactive: false, zIndexOffset: 100 }).addTo(map)
    })

    // Initial center on selected vehicle
    map.setView(currentCoords, 14)

    // 5. Stops Layer
    const stopsGroup = L.layerGroup().addTo(map)
    stopsLayerRef.current = stopsGroup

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
        .addTo(stopsGroup)
    })

    // 6. Buses Dynamic Layer
    busesLayerRef.current = L.layerGroup().addTo(map)

    // 7. Alerts Layer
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

  // Update dynamic vehicles markers
  useEffect(() => {
    const busesLayer = busesLayerRef.current
    if (!busesLayer || !layersConfig.buses) return
    busesLayer.clearLayers()

    // Determine vehicles to render
    const allPositions = positions.length > 0 ? positions : [
      { vehicle: 'UT-101', latitude: -3.048, longitude: -60.010, timestamp: now },
      { vehicle: 'UT-102', latitude: -3.078, longitude: -60.038, timestamp: now },
      { vehicle: 'UT-103', latitude: -3.105, longitude: -60.030, timestamp: now },
    ]

    allPositions.forEach(p => {
      const isSelected = p.vehicle === selectedBusId
      const v = fleet.find(item => item.id === p.vehicle) || { id: p.vehicle }

      // Glowing Bus Icon matching Driver Navigation
      const busIcon = L.divIcon({
        className: 'passenger-live-bus-marker',
        html: `
          <div class="driver-own-pin-wrap ${isSelected ? 'selected-bus-pulse' : ''}">
            <div class="own-pin-halo" style="${isSelected ? 'background: rgba(0, 217, 255, 0.45);' : 'background: rgba(131, 232, 90, 0.3);'}"></div>
            <div class="own-pin-core" style="${isSelected ? 'background: #008FE5; border-color: #00D9FF;' : 'background: #0D2135; border-color: #72E34B;'}">
              <span class="own-pin-icon" style="font-size: 13px;">🚍</span>
            </div>
            <div class="other-bus-pill" style="position: absolute; bottom: -18px; left: 50%; transform: translateX(-50%); ${isSelected ? 'border-color: #00D9FF; color: #00D9FF; background: rgba(8, 24, 40, 0.95);' : ''}">
              <span>${p.vehicle}</span>
            </div>
          </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      })

      const marker = L.marker([p.latitude, p.longitude], {
        icon: busIcon,
        zIndexOffset: isSelected ? 1200 : 800,
      }).addTo(busesLayer)

      marker.on('click', () => {
        setSelectedBusId(p.vehicle)
        if (mapInstance.current) {
          mapInstance.current.setView([p.latitude, p.longitude], 15, { animate: true })
        }
      })
    })

    // If followMode is enabled, auto-center on the selected bus
    if (followMode && mapInstance.current) {
      const selPos = allPositions.find(p => p.vehicle === selectedBusId)
      if (selPos) {
        mapInstance.current.setView([selPos.latitude, selPos.longitude], mapInstance.current.getZoom(), { animate: true })
      }
    }
  }, [positions, selectedBusId, followMode, layersConfig.buses, now])

  // Center on Selected Bus
  function handleCenterBus() {
    if (mapInstance.current) {
      mapInstance.current.setView(currentCoords, 15, { animate: true })
    }
  }

  // Locate User (GPS)
  function handleLocateUser() {
    if (navigator.geolocation && mapInstance.current) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          const loc = [pos.coords.latitude, pos.coords.longitude]
          mapInstance.current.setView(loc, 16, { animate: true })
          L.circleMarker(loc, {
            radius: 8,
            color: '#FFFFFF',
            fillColor: '#00D9FF',
            fillOpacity: 1,
            weight: 3,
          }).addTo(mapInstance.current)
        },
        () => handleCenterBus(),
        { timeout: 6000 }
      )
    } else {
      handleCenterBus()
    }
  }

  return (
    <div className="passenger-navigation-container">
      {/* Fullscreen Dark Cartography Map Canvas */}
      <div ref={mapRef} className="driver-leaflet-canvas" />

      {/* Top Floating Header with Back Button & Vehicle Selector */}
      <div className="passenger-map-top-bar">
        <button
          className="passenger-map-back-btn"
          onClick={() => onNavigate('/usuario')}
          aria-label="Voltar para início"
        >
          <ArrowLeft size={18} />
          <span>Início</span>
        </button>

        {/* Bus Selector Pills */}
        <div className="passenger-bus-selector-pills">
          {fleet.map(b => (
            <button
              key={b.id}
              className={`passenger-bus-pill-btn ${selectedBusId === b.id ? 'active' : ''}`}
              onClick={() => {
                setSelectedBusId(b.id)
                const p = positions.find(pos => pos.vehicle === b.id)
                if (p && mapInstance.current) {
                  mapInstance.current.setView([p.latitude, p.longitude], 15, { animate: true })
                }
              }}
            >
              <span>🚍 {b.id}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Floating Controls (Right Side) */}
      <div className="driver-map-controls-panel">
        <button 
          className="driver-map-ctrl-btn" 
          onClick={handleCenterBus}
          title="Centralizar no ônibus selecionado"
          aria-label="Centralizar"
        >
          <LocateFixed size={20} />
        </button>

        <button 
          className="driver-map-ctrl-btn" 
          onClick={handleLocateUser}
          title="Minha localização (GPS)"
          aria-label="Meu GPS"
        >
          <NavIcon size={19} />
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
          onClick={() => mapInstance.current?.zoomIn()}
          title="Aproximar zoom"
          aria-label="Zoom +"
        >
          <Plus size={20} />
        </button>

        <button 
          className="driver-map-ctrl-btn" 
          onClick={() => mapInstance.current?.zoomOut()}
          title="Afastar zoom"
          aria-label="Zoom -"
        >
          <Minus size={20} />
        </button>

        <button 
          className={`driver-map-ctrl-btn ${followMode ? 'active' : ''}`} 
          onClick={() => setFollowMode(!followMode)}
          title={followMode ? 'Desativar modo acompanhamento' : 'Ativar modo acompanhamento ao vivo'}
          aria-label="Acompanhamento"
        >
          <Compass size={20} />
        </button>
      </div>

      {/* Floating Passenger HUD Bottom Card */}
      <div className="driver-nav-hud-card" style={{ bottom: '16px' }}>
        <div className="hud-stop-header">
          <div>
            <span className="hud-eyebrow" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="pulse-dot-green" />
              Rastreamento em Tempo Real · Linha UT-01
            </span>
            <h3 className="hud-stop-name" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>{selectedVehicle.id}</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#A4BCD1' }}>
                · {selectedVehicle.driver || 'Carlos Silva'}
              </span>
            </h3>
            <span className="hud-stop-avenue">
              Sentido Centro Histórico (Teatro Amazonas)
            </span>
          </div>

          <div className="hud-eta-badge">
            <span className="eta-min">{etaDisplay} min</span>
            <span className="eta-dist">Previsão ao vivo</span>
          </div>
        </div>

        {/* 3 Metric Cells */}
        <div className="hud-metrics-row">
          <div className="hud-metric-cell">
            <span className="hud-cell-label">Velocidade</span>
            <strong className="hud-cell-val" style={{ color: '#00D9FF' }}>24 km/h</strong>
          </div>

          <div className="hud-metric-divider" />

          <div className="hud-metric-cell">
            <span className="hud-cell-label">Lotação</span>
            <strong className="hud-cell-val" style={{ color: '#72E34B' }}>45% (Livre)</strong>
          </div>

          <div className="hud-metric-divider" />

          <div className="hud-metric-cell">
            <span className="hud-cell-label">Status</span>
            <strong className="hud-cell-val" style={{ color: '#72E34B', fontSize: '13px' }}>Normal</strong>
          </div>
        </div>
      </div>

      {/* Layers Modal */}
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
                <span>Traçado do Corredor Norte–Centro</span>
              </label>

              <label className="driver-checkbox-row">
                <input 
                  type="checkbox" 
                  checked={layersConfig.stops} 
                  onChange={e => setLayersConfig({ ...layersConfig, stops: e.target.checked })} 
                />
                <span>Paradas de ônibus</span>
              </label>

              <label className="driver-checkbox-row">
                <input 
                  type="checkbox" 
                  checked={layersConfig.buses} 
                  onChange={e => setLayersConfig({ ...layersConfig, buses: e.target.checked })} 
                />
                <span>Veículos ativos (UT-101, UT-102, UT-103)</span>
              </label>
            </div>

            <button 
              className="driver-primary-button" 
              onClick={() => setShowLayersModal(false)}
              style={{ marginTop: '16px', minHeight: '44px' }}
            >
              Concluir
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
