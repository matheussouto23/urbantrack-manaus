import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { fleet, kinds, path, stops } from '../../route'

export default function StreetMap({ positions, alerts, selected, onSelect, stop }) {
  const root = useRef(null)
  const map = useRef(null)
  const layers = useRef(null)
  const select = useRef(onSelect)
  select.current = onSelect

  useEffect(() => {
    const instance = L.map(root.current, { scrollWheelZoom: false, zoomControl: true })
    map.current = instance

    // Dark sleek CartoDB map tiles matching the deep navy digital twin aesthetic
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap',
    }).addTo(instance)

    // Route polyline: Glowing electric cyan / blue neon path
    L.polyline(path, { color: '#00C8FF', weight: 8, opacity: 0.4 }).addTo(instance)
    L.polyline(path, { color: '#22E1E6', weight: 4, opacity: 0.95 }).addTo(instance)

    instance.fitBounds(path, { padding: [35, 35] })
    layers.current = L.layerGroup().addTo(instance)

    const observer = new ResizeObserver(() => instance.invalidateSize())
    observer.observe(root.current)
    return () => {
      observer.disconnect()
      instance.remove()
    }
  }, [])

  useEffect(() => {
    const layer = layers.current
    if (!layer) return
    layer.clearLayers()

    // Stop markers
    stops.forEach((point, idx) => {
      const isSelectedStop = point === stop
      const isTerminal = idx === 0 || idx === 6

      L.circleMarker(point.coords, {
        radius: isSelectedStop ? 8 : isTerminal ? 6 : 4,
        color: isSelectedStop ? '#22E1E6' : '#18577F',
        fillColor: isSelectedStop ? '#22E1E6' : isTerminal ? '#00C8FF' : '#0A2138',
        fillOpacity: 1,
        weight: 2,
      }).bindTooltip(`<strong>${point.name}</strong>`, { className: 'custom-map-tooltip' }).addTo(layer)
    })

    // Vehicle markers with floating high-tech pins
    positions.forEach(pos => {
      const vehicle = fleet.find(item => item.id === pos.vehicle)
      if (!vehicle) return

      const isSelected = selected === vehicle.id
      const icon = L.divIcon({
        className: 'bus-pin-wrapper',
        html: `
          <div style="
            background: ${isSelected ? 'linear-gradient(135deg, #0878D1, #00C8FF)' : '#061526'};
            border: 2px solid ${vehicle.color || '#22E1E6'};
            color: #fff;
            padding: 3px 6px;
            border-radius: 6px;
            font-size: 11px;
            font-weight: 700;
            font-family: var(--font-mono);
            box-shadow: 0 0 10px ${isSelected ? 'rgba(0,200,255,0.7)' : 'rgba(0,0,0,0.5)'};
            white-space: nowrap;
            display: inline-flex;
            align-items: center;
            gap: 4px;
            transform: translate(-50%, -50%);
          ">
            <span style="width: 6px; height: 6px; border-radius: 50%; background: ${vehicle.color || '#22E1E6'}"></span>
            ${vehicle.id}
          </div>
        `,
        iconSize: [60, 24],
        iconAnchor: [30, 12],
      })

      L.marker([pos.latitude, pos.longitude], { icon, title: vehicle.id })
        .on('click', () => select.current?.(vehicle.id))
        .addTo(layer)
    })

    // Alert markers
    alerts.forEach(alert => {
      L.circleMarker([alert.latitude, alert.longitude], {
        radius: 9,
        color: '#FF5268',
        fillColor: '#FF5268',
        fillOpacity: 0.85,
        weight: 2,
      }).bindTooltip(`<strong>${kinds[alert.kind] || 'Ocorrência'}</strong>: ${alert.note || alert.vehicle}`).addTo(layer)
    })
  }, [positions, alerts, selected, stop])

  return (
    <div
      className="street-map"
      ref={root}
      style={{ width: '100%', height: '100%', minHeight: '400px' }}
      aria-label="Mapa cartográfico do corredor de Manaus"
    />
  )
}
