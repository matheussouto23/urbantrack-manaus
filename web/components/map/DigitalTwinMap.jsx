import { useEffect, useRef, useState, useMemo } from 'react'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { fleet, path, stops, project } from '../../route'

// Coordinate projection from Manaus GPS to 3D world space
// Center around Manaus corridor: lat -3.082, lon -60.009
const world = ([lat, lon], y = 0) => new T.Vector3(
  (lon + 60.009) * 1200,
  y,
  -(lat + 3.082) * 1200
)

const box = (w, h, d, color, metalness = 0.2, roughness = 0.7) => {
  return new T.Mesh(
    new T.BoxGeometry(w, h, d),
    new T.MeshStandardMaterial({ color, metalness, roughness })
  )
}

function createBusMesh(colorHex) {
  const group = new T.Group()

  // Main chassis/body
  const body = new T.Mesh(
    new T.BoxGeometry(1.4, 1.2, 3.4),
    new T.MeshStandardMaterial({ color: colorHex, metalness: 0.6, roughness: 0.3 })
  )
  body.position.y = 0.9
  group.add(body)

  // Dark tinted panoramic glass
  const glass = new T.Mesh(
    new T.BoxGeometry(1.44, 0.5, 3.2),
    new T.MeshStandardMaterial({ color: '#041220', roughness: 0.1, metalness: 0.9 })
  )
  glass.position.y = 1.2
  group.add(glass)

  // Headlights (glowing cyan/white)
  const headlightMat = new T.MeshBasicMaterial({ color: '#22E1E6' })
  for (const x of [-0.5, 0.5]) {
    const light = new T.Mesh(new T.BoxGeometry(0.2, 0.12, 0.05), headlightMat)
    light.position.set(x, 0.7, -1.72)
    group.add(light)
  }

  // Taillights (glowing red)
  const taillightMat = new T.MeshBasicMaterial({ color: '#FF5268' })
  for (const x of [-0.5, 0.5]) {
    const light = new T.Mesh(new T.BoxGeometry(0.2, 0.12, 0.05), taillightMat)
    light.position.set(x, 0.7, 1.72)
    group.add(light)
  }

  // Wheels
  const wheelMat = new T.MeshStandardMaterial({ color: '#03080F', roughness: 0.9 })
  const wheelGeom = new T.CylinderGeometry(0.28, 0.28, 0.22, 12)
  wheelGeom.rotateZ(Math.PI / 2)
  for (const x of [-0.7, 0.7]) {
    for (const z of [-1.0, 1.0]) {
      const wheel = new T.Mesh(wheelGeom, wheelMat)
      wheel.position.set(x, 0.28, z)
      group.add(wheel)
    }
  }

  // Floating holographic vehicle beacon
  const beacon = new T.Mesh(
    new T.OctahedronGeometry(0.45),
    new T.MeshBasicMaterial({ color: colorHex, wireframe: false })
  )
  beacon.position.y = 2.8
  group.add(beacon)

  // Beacon ring
  const ring = new T.Mesh(
    new T.RingGeometry(0.6, 0.75, 16),
    new T.MeshBasicMaterial({ color: colorHex, side: T.DoubleSide })
  )
  ring.rotation.x = Math.PI / 2
  ring.position.y = 2.8
  group.add(ring)

  return group
}

function buildManausEnvironment(scene) {
  // 1. Atmosphere: Midnight blue background and depth fog
  scene.background = new T.Color('#020B16')
  scene.fog = new T.FogExp2('#020B16', 0.0055)

  // 2. Cybernetic Ground Grid
  const grid = new T.GridHelper(260, 130, '#00C8FF', '#0A2138')
  grid.position.y = -0.05
  scene.add(grid)

  // 3. Ambient & Directional Lights
  const hemiLight = new T.HemisphereLight('#00C8FF', '#020B16', 1.2)
  scene.add(hemiLight)

  const moonLight = new T.DirectionalLight('#22E1E6', 1.8)
  moonLight.position.set(-60, 120, 80)
  scene.add(moonLight)

  const warmAccentLight = new T.DirectionalLight('#FACC55', 0.8)
  warmAccentLight.position.set(80, 50, -40)
  scene.add(warmAccentLight)

  // 4. RIO NEGRO WATERFRONT
  // Rio Negro flows south of Manaus (Z > 45 in our coordinate system)
  const waterGeom = new T.PlaneGeometry(300, 160)
  const waterMat = new T.MeshStandardMaterial({
    color: '#031020',
    metalness: 0.9,
    roughness: 0.15,
  })
  const water = new T.Mesh(waterGeom, waterMat)
  water.rotation.x = -Math.PI / 2
  water.position.set(10, -0.1, 95)
  scene.add(water)

  // Boats / Vessels on Rio Negro
  for (let i = 0; i < 7; i++) {
    const boat = box(2.4 + (i % 3) * 1.5, 0.9, 5.5 + (i % 4) * 2.5, '#0E2945')
    boat.position.set(-50 + i * 22, 0.2, 70 + (i % 3) * 16)
    boat.rotation.y = (i * 0.4)
    scene.add(boat)

    const boatLight = new T.PointLight(i % 2 === 0 ? '#22E1E6' : '#FACC55', 2.0, 15)
    boatLight.position.set(-50 + i * 22, 1.2, 70 + (i % 3) * 16)
    scene.add(boatLight)
  }

  // 5. PONTE RIO NEGRO (Cable-Stayed Bridge in the distance)
  const bridgePylonMat = new T.MeshStandardMaterial({ color: '#0A2138', metalness: 0.5, roughness: 0.5 })
  const cableMat = new T.LineBasicMaterial({ color: '#FF5268' })

  // Bridge deck
  const bridgeDeck = box(140, 0.8, 4.2, '#0878D1')
  bridgeDeck.position.set(-80, 4.5, 85)
  bridgeDeck.rotation.y = -0.3
  scene.add(bridgeDeck)

  // Cable-stayed main pylon
  const pylon = box(3.2, 28, 3.2, '#18577F')
  pylon.position.set(-80, 14, 85)
  scene.add(pylon)

  // Bridge cables (stayed fan)
  for (let c = -5; c <= 5; c++) {
    if (c === 0) continue
    const cableGeom = new T.BufferGeometry().setFromPoints([
      new T.Vector3(-80, 26, 85),
      new T.Vector3(-80 + c * 8, 4.8, 85 + c * 2.4),
    ])
    const cable = new T.Line(cableGeom, cableMat)
    scene.add(cable)
  }

  // 6. CORREDOR NORTE-CENTRO (Road ribbon & neon tube)
  const roadPoints = path.map(pt => world(pt, 0.12))
  for (let i = 1; i < roadPoints.length; i++) {
    const p1 = roadPoints[i - 1]
    const p2 = roadPoints[i]
    const dist = p1.distanceTo(p2)

    // Base dark road
    const roadSeg = box(1.2, 0.08, dist + 0.3, '#081D33')
    roadSeg.position.copy(p1).lerp(p2, 0.5)
    roadSeg.rotation.y = Math.atan2(p2.x - p1.x, p2.z - p1.z)
    scene.add(roadSeg)

    // Neon route line in the middle (Cyan/Electric Blue)
    const neonLine = box(0.35, 0.15, dist + 0.1, '#00C8FF')
    neonLine.position.copy(p1).lerp(p2, 0.5)
    neonLine.rotation.y = Math.atan2(p2.x - p1.x, p2.z - p1.z)
    scene.add(neonLine)
  }

  // 7. MANAUS DENSE CITY BLOCKS (Extruded 3D Buildings)
  const buildingPalette = ['#0A2138', '#071829', '#0E2C4A', '#0D263E', '#103656']
  const windowPalette = [
    new T.Color('#22E1E6'),
    new T.Color('#00C8FF'),
    new T.Color('#FACC55'),
    new T.Color('#FFFFFF'),
  ]

  const geom = new T.BoxGeometry(1, 1, 1)
  const instancedBuildings = new T.InstancedMesh(
    geom,
    new T.MeshStandardMaterial({
      color: '#0A2138',
      roughness: 0.4,
      metalness: 0.6,
    }),
    950
  )

  const tempObj = new T.Object3D()
  let count = 0
  let seed = 73
  const rand = () => {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 4294967296
  }

  for (let x = -65; x <= 60; x += 3.2) {
    for (let z = -65; z <= 65; z += 3.8) {
      if (count >= 950 || rand() < 0.28) continue

      // Geographic checks: keep clear of Rio Negro and road corridor
      const lat = -z / 1200 - 3.082
      const lon = x / 1200 - 60.009
      const corridorDev = project([lat, lon]).deviation
      if (corridorDev < 155 || z > 55) continue

      // Height variation: taller downtown near Centro (z > 20) and around Djalma Batista
      const isHighRise = (z > 15 && z < 45 && Math.abs(x) < 25) || rand() > 0.88
      const h = isHighRise ? (4.0 + rand() * 11.0) : (1.2 + rand() * 4.0)
      const w = 1.4 + rand() * 1.5
      const d = 1.5 + rand() * 1.6

      tempObj.position.set(x + (rand() - 0.5) * 0.8, h / 2, z + (rand() - 0.5) * 0.8)
      tempObj.scale.set(w, h, d)
      tempObj.updateMatrix()

      instancedBuildings.setMatrixAt(count, tempObj.matrix)
      const bColor = new T.Color(buildingPalette[Math.floor(rand() * buildingPalette.length)])
      if (rand() > 0.6) {
        // Subtle emissive tint
        bColor.add(windowPalette[Math.floor(rand() * windowPalette.length)].clone().multiplyScalar(0.08))
      }
      instancedBuildings.setColorAt(count++, bColor)
    }
  }
  instancedBuildings.count = count
  scene.add(instancedBuildings)

  // 8. TEATRO AMAZONAS LANDMARK (Historic Centro at Stop 6)
  const teatroStop = stops[6] // Teatro Amazonas
  const teatroPos = world(teatroStop.coords, 0.2)

  const teatroGroup = new T.Group()
  teatroGroup.position.copy(teatroPos).add(new T.Vector3(3.2, 0, 0))

  // Neoclassical main structure
  const teatroBase = box(4.5, 3.2, 5.2, '#0E2945')
  teatroBase.position.y = 1.6
  teatroGroup.add(teatroBase)

  // Pediment portico
  const portico = box(3.4, 1.2, 1.2, '#18577F')
  portico.position.set(0, 3.4, -2.4)
  teatroGroup.add(portico)

  // Famous Mosaic Dome of Teatro Amazonas (glowing gold and blue)
  const dome = new T.Mesh(
    new T.SphereGeometry(1.5, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    new T.MeshStandardMaterial({
      color: '#FACC55',
      roughness: 0.2,
      metalness: 0.8,
      emissive: '#0878D1',
      emissiveIntensity: 0.35,
    })
  )
  dome.position.set(0, 3.2, 0)
  teatroGroup.add(dome)

  // Dome lantern
  const lantern = box(0.4, 0.8, 0.4, '#22E1E6')
  lantern.position.set(0, 4.8, 0)
  teatroGroup.add(lantern)

  // Spotlight on Teatro Amazonas
  const teatroLight = new T.PointLight('#22E1E6', 3.0, 25)
  teatroLight.position.set(0, 6, 2)
  teatroGroup.add(teatroLight)

  scene.add(teatroGroup)

  // 9. BUS TERMINALS & STOPS
  stops.forEach((stop, idx) => {
    const pos = world(stop.coords, 0.2)

    // Base ring
    const markerRing = new T.Mesh(
      new T.CylinderGeometry(0.7, 0.9, 0.2, 16),
      new T.MeshBasicMaterial({ color: idx === 0 || idx === 6 ? '#22E1E6' : '#00C8FF' })
    )
    markerRing.position.copy(pos)
    scene.add(markerRing)

    // Vertical light beam at key terminals (Cidade Nova T3 and Centro)
    if (idx === 0 || idx === 6) {
      const beam = new T.Mesh(
        new T.CylinderGeometry(0.12, 0.12, 14, 8),
        new T.MeshBasicMaterial({ color: '#00C8FF', transparent: true, opacity: 0.35 })
      )
      beam.position.copy(pos).y += 7
      scene.add(beam)
    }
  })
}

export default function DigitalTwinMap({ positions, selected, onSelect, currentTime }) {
  const mountRef = useRef(null)
  const busesRef = useRef([])
  const cameraRef = useRef(null)
  const controlsRef = useRef(null)
  const [screenCoords, setScreenCoords] = useState({})

  // Target positions for smooth LERP animation
  const targetPos = useRef({})
  const currentPos = useRef({})

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    let renderer
    try {
      renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    } catch {
      return
    }

    const scene = new T.Scene()
    buildManausEnvironment(scene)

    const camera = new T.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 400)
    camera.position.set(65, 88, 72)
    cameraRef.current = camera

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.minDistance = 25
    controls.maxDistance = 220
    controls.maxPolarAngle = Math.PI / 2.2
    controlsRef.current = controls

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    container.appendChild(renderer.domElement)

    // Create 3D bus models
    busesRef.current = fleet.map(vehicle => {
      const model = createBusMesh(vehicle.color || '#00C8FF')
      model.visible = false
      scene.add(model)
      return { id: vehicle.id, model }
    })

    // Animation Loop with LERP
    let reqId
    const animate = () => {
      reqId = requestAnimationFrame(animate)
      controls.update()

      // Smooth interpolation for bus positions
      fleet.forEach(vehicle => {
        const id = vehicle.id
        const target = targetPos.current[id]
        if (!target) return

        if (!currentPos.current[id]) {
          currentPos.current[id] = target.clone()
        } else {
          currentPos.current[id].lerp(target, 0.08)
        }

        const busItem = busesRef.current.find(b => b.id === id)
        if (busItem && busItem.model) {
          busItem.model.position.copy(currentPos.current[id])
          busItem.model.visible = true
        }
      })

      // Project 3D vehicle positions to 2D screen coordinates for floating badges
      if (container && camera) {
        const coords = {}
        const widthHalf = container.clientWidth / 2
        const heightHalf = container.clientHeight / 2

        fleet.forEach(vehicle => {
          const cPos = currentPos.current[vehicle.id]
          if (cPos) {
            const screenVec = cPos.clone().add(new T.Vector3(0, 3.5, 0))
            screenVec.project(camera)
            if (screenVec.z < 1) {
              const rawX = screenVec.x * widthHalf + widthHalf
              const rawY = -(screenVec.y * heightHalf) + heightHalf
              // Clamp with padding so tags never clip the viewport borders
              coords[vehicle.id] = {
                x: Math.max(38, Math.min(container.clientWidth - 38, rawX)),
                y: Math.max(28, Math.min(container.clientHeight - 18, rawY)),
              }
            }
          }
        })
        setScreenCoords(coords)
      }

      renderer.render(scene, camera)
    }
    animate()

    // Resize observer
    const handleResize = () => {
      if (!container) return
      camera.aspect = container.clientWidth / Math.max(container.clientHeight, 1)
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
      renderer.render(scene, camera)
    }
    const observer = new ResizeObserver(handleResize)
    observer.observe(container)

    return () => {
      cancelAnimationFrame(reqId)
      observer.disconnect()
      controls.dispose()
      scene.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose()
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose())
          else obj.material.dispose()
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  // Update target positions from backend telemetries
  useEffect(() => {
    positions.forEach(pos => {
      const v = fleet.find(item => item.id === pos.vehicle)
      if (v) {
        targetPos.current[pos.vehicle] = world([pos.latitude, pos.longitude], 0.25)
      }
    })
  }, [positions])

  // Center camera when selected vehicle changes
  useEffect(() => {
    if (selected && targetPos.current[selected] && controlsRef.current) {
      const t = targetPos.current[selected]
      controlsRef.current.target.lerp(t, 0.4)
    }
  }, [selected])

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

      {/* Floating 3D Holographic Badges */}
      {fleet.map(v => {
        const coord = screenCoords[v.id]
        if (!coord) return null
        const isSel = selected === v.id

        return (
          <div
            key={v.id}
            onClick={() => onSelect(v.id)}
            style={{
              position: 'absolute',
              left: `${coord.x}px`,
              top: `${coord.y}px`,
              transform: 'translate(-50%, -100%)',
              pointerEvents: 'auto',
              cursor: 'pointer',
              zIndex: isSel ? 20 : 15,
              transition: 'transform 100ms ease',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '3px 8px',
                borderRadius: '5px',
                background: isSel ? 'rgba(8, 120, 209, 0.95)' : 'rgba(6, 21, 38, 0.88)',
                border: `1px solid ${isSel ? '#22E1E6' : v.color || '#00C8FF'}`,
                boxShadow: isSel ? '0 0 12px rgba(34, 225, 230, 0.6)' : '0 2px 8px rgba(0,0,0,0.4)',
                color: '#fff',
                fontSize: '11px',
                fontWeight: 700,
                fontFamily: 'var(--font-mono)',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: v.color || '#22E1E6',
                }}
              />
              <span>{v.id}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
