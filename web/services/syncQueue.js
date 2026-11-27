// Queue for offline position updates and incident reports
const QUEUE_POSITIONS_KEY = 'urbantrack_offline_positions'
const QUEUE_INCIDENTS_KEY = 'urbantrack_offline_incidents'

export function getOfflinePositions() {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_POSITIONS_KEY) || '[]')
  } catch {
    return []
  }
}

export function enqueuePosition(position) {
  const current = getOfflinePositions()
  current.push({ ...position, queuedAt: Date.now() })
  // Keep up to 50 latest offline positions
  if (current.length > 50) current.shift()
  localStorage.setItem(QUEUE_POSITIONS_KEY, JSON.stringify(current))
}

export function clearPositionsQueue() {
  localStorage.removeItem(QUEUE_POSITIONS_KEY)
}

export function getOfflineIncidents() {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_INCIDENTS_KEY) || '[]')
  } catch {
    return []
  }
}

export function enqueueIncident(incident) {
  const current = getOfflineIncidents()
  current.push({ ...incident, queuedAt: Date.now() })
  localStorage.setItem(QUEUE_INCIDENTS_KEY, JSON.stringify(current))
}

export function clearIncidentsQueue() {
  localStorage.removeItem(QUEUE_INCIDENTS_KEY)
}

export async function flushQueues(token, sendFn) {
  if (!navigator.onLine || !token) return { positionsSent: 0, incidentsSent: 0 }

  const pendingPos = getOfflinePositions()
  const pendingInc = getOfflineIncidents()
  let pSent = 0
  let iSent = 0

  if (pendingPos.length > 0) {
    // Send latest position
    const latest = pendingPos[pendingPos.length - 1]
    try {
      await sendFn('positions', latest, token)
      clearPositionsQueue()
      pSent = pendingPos.length
    } catch {}
  }

  if (pendingInc.length > 0) {
    for (const incident of pendingInc) {
      try {
        await sendFn('alerts', incident, token)
        iSent++
      } catch {}
    }
    clearIncidentsQueue()
  }

  return { positionsSent: pSent, incidentsSent: iSent }
}
