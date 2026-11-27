import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Navigation, Maximize2 } from 'lucide-react'
import { fleet, path, stops } from '../../route'

export default function PassengerMap({
  positions = [],
  onSelectBus,
  onSelectStop,
  onExpandMap,
}) {
  const mapRef = useRef(null)
  const mapInstance = useRef(null)
  const layerRef = useRef(null)

  useEffect(() => {
    if (!mapRef.current) return

    // Leaflet base map
    const map = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: false,
    })
    mapInstance.current = map

    // Crisp, watermark-free, API-key-free Dark Cartography Tiles (OpenStreetMap with night filter)
    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      subdomains: ['a', 'b', 'c'],
      className: 'driver-dark-tiles',
    }).addTo(map)

    tileLayer.on('tileerror', () => {})

    // Luminous Cyan Route Polyline
    L.polyline(path, {
      color: '#00D9FF',
      weight: 5,
      opacity: 0.95,
      lineCap: 'round',
      lineJoin: 'round',
      className: 'driver-luminous-route',
    }).addTo(map)

    // Neighborhood overlay labels matching Manaus mockup
    const districts = [
      { name: 'CIDADE NOVA', coords: [-3.033, -60.015] },
      { name: 'NOVA CIDADE', coords: [-3.065, -59.960] },
      { name: 'ALEIXO', coords: [-3.085, -59.950] },
      { name: 'DOM PEDRO', coords: [-3.092, -60.080] },
      { name: 'ADRIANÓPOLIS', coords: [-3.120, -59.950] },
      { name: 'CENTRO', coords: [-3.142, -60.024], isCentro: true },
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

    // Water label for Rio Negro
    const waterIcon = L.divIcon({
      className: 'map-water-label dark-water',
      html: `<span>Rio Negro</span>`,
      iconSize: [80, 20],
      iconAnchor: [40, 10],
    })
    L.marker([-3.148, -60.075], { icon: waterIcon, interactive: false, zIndexOffset: 50 }).addTo(map)

    // Markers layer
    layerRef.current = L.layerGroup().addTo(map)

    // Initial view bounding route
    map.fitBounds(path, { padding: [28, 28] })

    // Invalidate size on mount & resize
    const timer = setTimeout(() => map.invalidateSize(), 150)
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(mapRef.current)

    return () => {
      clearTimeout(timer)
      observer.disconnect()
      map.remove()
    }
  }, [])

  // Update dynamic markers
  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return
    layer.clearLayers()

    // 1. Render Stops with dark nodes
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

      const marker = L.marker(st.coords, { icon: stopIcon }).addTo(layer)
      marker.on('click', () => onSelectStop?.(st))
    })

    // 2. Render Vehicles with glowing halo pins matching Driver Navigation
    const busList = positions.length > 0 ? positions : [
      { vehicle: 'UT-101', latitude: -3.048, longitude: -60.010 },
      { vehicle: 'UT-102', latitude: -3.078, longitude: -60.038 },
      { vehicle: 'UT-103', latitude: -3.105, longitude: -60.030 },
    ]

    busList.forEach(pos => {
      const isPrimary = pos.vehicle === 'UT-101'

      const busIcon = L.divIcon({
        className: 'passenger-custom-bus-pin',
        html: `
          <div class="driver-own-pin-wrap" style="transform: scale(0.85);">
            <div class="own-pin-halo" style="${isPrimary ? 'background: rgba(0, 217, 255, 0.45);' : 'background: rgba(131, 232, 90, 0.35);'}"></div>
            <div class="own-pin-core" style="${isPrimary ? 'background: #008FE5; border-color: #00D9FF;' : 'background: #0D2135; border-color: #72E34B;'}">
              <span class="own-pin-icon" style="font-size: 11px;">🚍</span>
            </div>
            <div class="other-bus-pill" style="position: absolute; bottom: -16px; left: 50%; transform: translateX(-50%); font-size: 9px; padding: 1px 5px; ${isPrimary ? 'border-color: #00D9FF; color: #00D9FF; background: rgba(8, 24, 40, 0.95);' : ''}">
              <span>${pos.vehicle}</span>
            </div>
          </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
      })

      const marker = L.marker([pos.latitude, pos.longitude], { 
        icon: busIcon,
        zIndexOffset: isPrimary ? 1000 : 800,
      }).addTo(layer)
      marker.on('click', () => onSelectBus?.(pos.vehicle))
    })
  }, [positions, onSelectBus, onSelectStop])

  function handleLocate() {
    if (navigator.geolocation && mapInstance.current) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          const loc = [pos.coords.latitude, pos.coords.longitude]
          mapInstance.current.setView(loc, 15, { animate: true })
          L.circleMarker(loc, {
            radius: 8,
            color: '#FFFFFF',
            fillColor: '#00D9FF',
            fillOpacity: 1,
            weight: 3,
          }).addTo(layerRef.current)
        },
        () => {
          mapInstance.current.fitBounds(path, { padding: [28, 28] })
        },
        { timeout: 6000 }
      )
    } else {
      mapInstance.current?.fitBounds(path, { padding: [28, 28] })
    }
  }

  return (
    <div className="passenger-map-card">
      <div className="passenger-leaflet-canvas" ref={mapRef} />

      {/* Floating Expand Map Button */}
      {onExpandMap && (
        <button
          className="passenger-map-expand-btn"
          onClick={onExpandMap}
          title="Ver mapa em tela cheia"
          aria-label="Expandir mapa"
        >
          <Maximize2 size={16} />
          <span>Ao Vivo</span>
        </button>
      )}

      {/* Floating Compass/Locate Button */}
      <button
        className="passenger-map-locate-btn"
        onClick={handleLocate}
        title="Centralizar mapa"
        aria-label="Minha localização"
      >
        <Navigation size={18} />
      </button>
    </div>
  )
}
