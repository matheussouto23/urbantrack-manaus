import { useEffect, useRef, useState } from 'react'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { fleet, path, project, stops } from './route'

const world = ([lat, lon], y = 0) => new T.Vector3((lon + 60.009) * 1050, y, -(lat + 3.082) * 1050)
const box = (w, h, d, color) => new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color }))
function bus(color) {
  const group = new T.Group()
  const body = box(1.15, 1.0, 2.8, color)
  body.position.y = 0.85
  const windows = box(1.18, 0.38, 2.62, '#143a38')
  windows.position.y = 1.08
  group.add(body, windows)
  for (const x of [-0.55, 0.55]) for (const z of [-0.87, 0.87]) {
    const wheel = box(0.25, 0.41, 0.42, '#0a1c1a')
    wheel.position.set(x, 0.42, z)
    group.add(wheel)
  }
  const marker = new T.Mesh(new T.OctahedronGeometry(0.55), new T.MeshBasicMaterial({ color }))
  marker.position.y = 2.35
  group.add(marker)
  return group
}

function town(scene) {
  scene.add(new T.GridHelper(170, 85, '#2b594d', '#234538'))
  scene.add(new T.HemisphereLight('#dcffe2', '#264438', 2.1))
  const sun = new T.DirectionalLight('#e0ffd7', 2.0)
  sun.position.set(-28, 82, 38)
  scene.add(sun)
  const roads = path.map(point => world(point, 0.10))
  for (let i = 1; i < roads.length; i++) {
    const a = roads[i - 1], b = roads[i]
    const segment = box(0.56, 0.08, a.distanceTo(b) + 0.55, '#91d96b')
    segment.position.copy(a).lerp(b, 0.5)
    segment.rotation.y = Math.atan2(b.x - a.x, b.z - a.z)
    scene.add(segment)
  }
  const palette = ['#365a50', '#426e61', '#527b6c', '#284f4a', '#5c8275']
  const geometry = new T.BoxGeometry()
  const blocks = new T.InstancedMesh(geometry, new T.MeshStandardMaterial({ color: '#ffffff' }), 800)
  const transform = new T.Object3D()
  let number = 0
  let seed = 41
  const random = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296 }
  for (let x = -51; x <= 47; x += 2.8) for (let z = -54; z < 55; z += 3.5) {
    if (number >= 800 || random() < 0.30) continue
    const lat = -z / 1050 - 3.082, lon = x / 1050 - 60.009
    if (project([lat, lon]).deviation < 145 || (z > 45 && x < -26)) continue
    const height = (0.6 + random() * 2.6) * (z > 8 ? 1.2 : 0.85)
    transform.position.set(x, height / 2, z)
    transform.scale.set(1 + random() * 1.0, height, 1.25 + random() * 0.85)
    transform.updateMatrix()
    blocks.setMatrixAt(number, transform.matrix)
    blocks.setColorAt(number++, new T.Color(palette[Math.floor(random() * palette.length)]))
  }
  blocks.count = number
  scene.add(blocks)
  stops.forEach((stop, index) => {
    const marker = new T.Mesh(new T.CylinderGeometry(0.49, 0.67, 0.3, 16),
      new T.MeshBasicMaterial({ color: '#d9ffb8' }))
    marker.position.copy(world(stop.coords, 0.2))
    scene.add(marker)
    if (index === 6 || index === 3) {
      const landmark = box(index === 6 ? 2.3 : 3.9, 1.9, 2.8, index === 6 ? '#ab7968' : '#759789')
      landmark.position.copy(world(stop.coords, 0.95)).x += 2.35
      scene.add(landmark)
      if (index === 6) {
        const dome = new T.Mesh(new T.SphereGeometry(0.9, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
          new T.MeshStandardMaterial({ color: '#e3b56d' }))
        dome.position.copy(landmark.position).y = 1.94
        scene.add(dome)
      }
    }
  })
}

export default function City({ positions }) {
  const host = useRef(null)
  const buses = useRef([])
  const [fallback, setFallback] = useState(false)
  useEffect(() => {
    let renderer
    try { renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' }) }
    catch { setFallback(true); return }
    const container = host.current
    const scene = new T.Scene()
    scene.background = new T.Color('#142e28')
    scene.fog = new T.Fog('#142e28', 130, 245)
    town(scene)
    const camera = new T.PerspectiveCamera(46, 1, 0.1, 350)
    camera.position.set(69, 101, 77)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.minDistance = 35
    controls.maxDistance = 205
    controls.maxPolarAngle = Math.PI / 2.6
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(renderer.domElement)
    buses.current = fleet.map(vehicle => {
      const model = bus(vehicle.color)
      model.visible = false
      scene.add(model)
      return model
    })
    const resize = () => {
      const { clientWidth: width, clientHeight: height } = container
      camera.aspect = width / Math.max(height, 1)
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(container)
    resize()
    renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera) })
    return () => {
      observer.disconnect()
      renderer.setAnimationLoop(null)
      controls.dispose()
      scene.traverse(object => { object.geometry?.dispose(); object.material?.dispose() })
      renderer.dispose()
      renderer.domElement.remove()
      buses.current = []
    }
  }, [])
  useEffect(() => {
    buses.current.forEach((model, index) => {
      const position = positions.find(item => item.vehicle === fleet[index].id)
      model.visible = Boolean(position)
      if (position) model.position.copy(world([position.latitude, position.longitude], 0.25))
    })
  }, [positions])
  return <div className="city" ref={host} aria-label="Maquete 3D do corredor">
    {fallback && <p className="map-fallback">WebGL indisponível. Use o botão Mapa de ruas para acompanhar a frota.</p>}
  </div>
}

