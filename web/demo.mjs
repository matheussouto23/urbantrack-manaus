import { fleet, line, pointAt, total } from './route.js'

const token = process.env.TRACKER_TOKEN
if (!token) throw new Error('Configure TRACKER_TOKEN.')

let tick = 0
while (true) {
  const timestamp = Math.floor(Date.now() / 1000)
  await Promise.all(fleet.map(async vehicle => {
    const progress = (vehicle.offset + tick * 0.003) % 1
    const [latitude, longitude] = pointAt(total * progress)
    try {
      const response = await fetch('http://127.0.0.1:8001/positions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ vehicle: vehicle.id, route: line, latitude, longitude, timestamp }),
        signal: AbortSignal.timeout(4000),
      })
      if (!response.ok) throw new Error('HTTP ' + response.status)
    } catch (error) {
      console.error(vehicle.id, error.message)
    }
  }))
  tick++
  await new Promise(resolve => setTimeout(resolve, 3000))
}
