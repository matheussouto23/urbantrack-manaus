import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { fleet, kinds, path, stops } from './route'

export default function StreetMap({ positions, alerts, selected, onSelect, stop }) {
  const root = useRef(null)
  const map = useRef(null)
  const layers = useRef(null)
  const select = useRef(onSelect)
  select.current = onSelect
  useEffect(() => {
    const instance = L.map(root.current, { scrollWheelZoom: false })
    map.current = instance
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(instance)
    L.polyline(path, { color: '#ffffff', weight: 9 }).addTo(instance)
    L.polyline(path, { color: '#246c56', weight: 5 }).addTo(instance)
    instance.fitBounds(path, { padding: [28, 26] })
    layers.current = L.layerGroup().addTo(instance)
    const observer = new ResizeObserver(() => instance.invalidateSize())
    observer.observe(root.current)
    return () => { observer.disconnect(); instance.remove() }
  }, [])
  useEffect(() => {
    const layer = layers.current
    layer.clearLayers()
    stops.forEach(point => {
      L.circleMarker(point.coords, {
        radius: point === stop ? 7 : 4, color: '#12382b', fillColor: point === stop ? '#b9f764' : '#fff',
        fillOpacity: 1, weight: 2,
      }).bindTooltip(point.name).addTo(layer)
    })
    positions.forEach(position => {
      const vehicle = fleet.find(item => item.id === position.vehicle)
      if (!vehicle) return
      const icon = L.divIcon({ className: 'bus-pin-wrapper',
        html: '<span class="bus-pin' + (selected === vehicle.id ? ' selected' : '') + '">' + vehicle.id.slice(-3) + '</span>',
        iconSize: [35, 35], iconAnchor: [17, 17] })
      L.marker([position.latitude, position.longitude], { icon, title: vehicle.id })
        .on('click', () => select.current?.(vehicle.id)).addTo(layer)
    })
    alerts.forEach(alert => {
      const label = document.createElement('span')
      label.textContent = kinds[alert.kind] || 'Ocorrência'
      L.circleMarker([alert.latitude, alert.longitude], {
        radius: 8, color: '#5a2b0d', fillColor: '#ffc977', fillOpacity: 1, weight: 2,
      }).bindTooltip(label).addTo(layer)
    })
  }, [positions, alerts, selected, stop])
  return <div className="street-map" ref={root} aria-label="Mapa do corredor demonstrativo de Manaus" />
}
