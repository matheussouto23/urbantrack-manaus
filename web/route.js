export const stops = [
  { name: 'Cidade Nova · T3', coords: [-3.0328, -59.9835] },
  { name: 'Av. Max Teixeira', coords: [-3.0545, -60.0083] },
  { name: 'Flores', coords: [-3.0767, -60.0255] },
  { name: 'Amazonas Shopping', coords: [-3.0919, -60.0248] },
  { name: 'Parque dos Bilhares', coords: [-3.1038, -60.0258] },
  { name: 'Constantino Nery · T1', coords: [-3.1234, -60.0265] },
  { name: 'Teatro Amazonas', coords: [-3.1303, -60.0234] },
]

export const path = [
  stops[0].coords, [-3.0378, -59.9848], [-3.0467, -59.9976], stops[1].coords,
  [-3.0571, -60.0193], [-3.0648, -60.0237], stops[2].coords,
  [-3.0845, -60.0258], [-3.0883, -60.0236], stops[3].coords,
  [-3.0986, -60.0248], stops[4].coords, [-3.1121, -60.0266],
  stops[5].coords, [-3.1273, -60.0265], stops[6].coords,
]

export const line = 'UT-01'
export const fleet = [
  { id: 'UT-101', driver: 'Motorista 01', color: '#b9f764', offset: 0.20 },
  { id: 'UT-102', driver: 'Motorista 02', color: '#56dfc8', offset: 0.55 },
  { id: 'UT-103', driver: 'Motorista 03', color: '#ffc977', offset: 0.79 },
]
export const kinds = { collision: 'Acidente na via', breakdown: 'Pane no ônibus', obstruction: 'Via obstruída' }
const meters = ([a, b], [c, d]) => Math.hypot((a - c) * 110540, (b - d) * 111150)
const lengths = path.slice(1).map((point, index) => meters(path[index], point))
export const total = lengths.reduce((sum, length) => sum + length, 0)

export function pointAt(distance) {
  let remaining = Math.max(0, Math.min(total, distance))
  for (const [i, length] of lengths.entries()) {
    if (remaining <= length || i === lengths.length - 1) {
      return path[i].map((value, axis) => value + (path[i + 1][axis] - value) * remaining / length)
    }
    remaining -= length
  }
}

export function project(coords) {
  let best = { distance: 0, deviation: Infinity }
  let travelled = 0
  lengths.forEach((length, i) => {
    const [a, b] = path[i]
    const [c, d] = path[i + 1]
    const x = (d - b) * 111150
    const y = (c - a) * 110540
    const ratio = Math.max(0, Math.min(1,
      ((coords[1] - b) * 111150 * x + (coords[0] - a) * 110540 * y) / (length * length)))
    const deviation = meters(coords, [a + (c - a) * ratio, b + (d - b) * ratio])
    if (deviation < best.deviation) best = { distance: travelled + ratio * length, deviation }
    travelled += length
  })
  return best
}

export function estimate(position, stop, now) {
  if (!position || position.route !== line || now - position.timestamp > 30) return null
  const current = project([position.latitude, position.longitude])
  const remaining = project(stop.coords).distance - current.distance
  if (current.deviation > 180 || remaining < -50) return null
  return Math.max(0, Math.ceil(remaining / (24000 / 60)))
}
