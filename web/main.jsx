import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'

// Shared Navigation & Layout
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'

// Portal
import PortalView from './pages/portal/PortalView'

// Passenger Views
import PassengerLayout from './pages/passenger/PassengerLayout'
import PassengerHome from './pages/passenger/PassengerHome'
import PassengerNavigation from './pages/passenger/PassengerNavigation'
import PassengerLines from './pages/passenger/PassengerLines'
import PassengerLineDetail from './pages/passenger/PassengerLineDetail'
import PassengerBusDetail from './pages/passenger/PassengerBusDetail'
import PassengerNearby from './pages/passenger/PassengerNearby'
import PassengerPlanner from './pages/passenger/PassengerPlanner'
import PassengerAlerts from './pages/passenger/PassengerAlerts'
import PassengerFavorites from './pages/passenger/PassengerFavorites'

// Driver Views
import DriverLayout from './pages/driver/DriverLayout'
import DriverHome from './pages/driver/DriverHome'
import DriverNavigation from './pages/driver/DriverNavigation'
import DriverSchedule from './pages/driver/DriverSchedule'
import DriverNewIncident from './pages/driver/DriverNewIncident'
import DriverIncidentList from './pages/driver/DriverIncidentList'
import DriverProfile from './pages/driver/DriverProfile'
import DriverConnectivity from './pages/driver/DriverConnectivity'

// Admin Views
import OperationView from './pages/OperationView'
import MonitoringView from './pages/MonitoringView'
import FleetView from './pages/FleetView'
import RoutesView from './pages/RoutesView'
import StopsView from './pages/StopsView'
import IncidentsView from './pages/IncidentsView'
import IndicatorsView from './pages/IndicatorsView'
import QualityView from './pages/QualityView'
import InfrastructureView from './pages/InfrastructureView'
import LabView from './pages/LabView'
import ReportsView from './pages/ReportsView'
import AlertsView from './pages/AlertsView'
import SettingsView from './pages/SettingsView'
import AdminDrivers from './pages/admin/AdminDrivers'
import AdminVehicles from './pages/admin/AdminVehicles'
import AdminLines from './pages/admin/AdminLines'
import AdminIncidentModeration from './pages/admin/AdminIncidentModeration'
import AdminSimulator from './pages/admin/AdminSimulator'

// Data & Helpers
import { fleet, line, pointAt, total } from './route'
import { driversList } from './data/transitData'
import { enqueuePosition, enqueueIncident, flushQueues, getOfflinePositions, getOfflineIncidents } from './services/syncQueue'
import './style.css'

const seconds = () => Math.floor(Date.now() / 1000)

async function send(path, payload, token) {
  const response = await fetch('/api/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify(payload),
  })
  if (!response.ok) {
    throw new Error(response.status === 401 ? 'Token inválido.' : 'O serviço não aceitou o envio.')
  }
  return response.json()
}

function parseRoute() {
  const path = window.location.pathname.toLowerCase()
  const hash = window.location.hash.toLowerCase().replace('#', '')
  const port = window.location.port

  // Dedicated Port 8081: Sistema do Usuário / Passageiro
  if (port === '8081') {
    const cleanPath = path.startsWith('/usuario') ? path.replace('/usuario', '') : path
    const sub = cleanPath.replace('/', '') || hash || 'home'
    return { area: 'passenger', sub: sub || 'home' }
  }

  // Dedicated Port 8082: Sistema do Motorista / Condutor
  if (port === '8082') {
    const cleanPath = path.startsWith('/motorista') ? path.replace('/motorista', '') : path
    const sub = cleanPath.replace('/', '') || hash || 'home'
    return { area: 'driver', sub: sub || 'home' }
  }

  // Dedicated Port 8083: Sistema Administrativo / Digital Twin 3D
  if (port === '8083') {
    const cleanPath = path.startsWith('/administracao') ? path.replace('/administracao', '') : path
    const sub = cleanPath.replace('/', '') || hash || 'visao'
    return { area: 'admin', sub: sub || 'visao' }
  }

  // Default / Porta 8080 ou Desenvolvimento Local
  if (hash === 'central' || hash.startsWith('administracao') || path.startsWith('/administracao')) {
    const sub = path.replace('/administracao', '').replace('/', '') || hash.replace('administracao/', '') || 'visao'
    return { area: 'admin', sub: sub || 'visao' }
  }
  if (hash === 'passageiro' || hash.startsWith('usuario') || path.startsWith('/usuario')) {
    const sub = path.replace('/usuario', '').replace('/', '') || hash.replace('usuario/', '') || 'home'
    return { area: 'passenger', sub: sub || 'home' }
  }
  if (hash === 'motorista' || path.startsWith('/motorista')) {
    const sub = path.replace('/motorista', '').replace('/', '') || hash.replace('motorista/', '') || 'home'
    return { area: 'driver', sub: sub || 'home' }
  }
  return { area: 'portal', sub: '' }
}

function App() {
  const [route, setRoute] = useState(parseRoute)
  const [collapsed, setCollapsed] = useState(false)
  const [snapshot, setSnapshot] = useState({ positions: [], alerts: [], source: 'loading' })
  const [now, setNow] = useState(seconds)
  const [selectedVehicle, setSelectedVehicle] = useState(fleet[0].id)
  const [token, setToken] = useState('token-apenas-para-demonstracao-local')
  const [tracking, setTracking] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [sending, setSending] = useState(false)

  // Driver operational state
  const [currentDriver, setCurrentDriver] = useState(driversList[0])
  const [tripActive, setTripActive] = useState(false)
  const [offlineCount, setOfflineCount] = useState(0)

  // Handle browser routing (History API + Hash)
  useEffect(() => {
    function onLocationChange() {
      setRoute(parseRoute())
    }
    window.addEventListener('popstate', onLocationChange)
    window.addEventListener('hashchange', onLocationChange)
    return () => {
      window.removeEventListener('popstate', onLocationChange)
      window.removeEventListener('hashchange', onLocationChange)
    }
  }, [])

  function navigateTo(to) {
    const port = window.location.port
    const host = window.location.hostname
    const protocol = window.location.protocol

    // Portal (Porta 8080) -> Redireciona para portas independentes dos subsistemas
    if (port === '8080') {
      if (to.startsWith('/usuario')) {
        const sub = to.replace('/usuario', '') || '/'
        window.location.href = `${protocol}//${host}:8081${sub}`
        return
      }
      if (to.startsWith('/motorista')) {
        const sub = to.replace('/motorista', '') || '/'
        window.location.href = `${protocol}//${host}:8082${sub}`
        return
      }
      if (to.startsWith('/administracao')) {
        const sub = to.replace('/administracao', '') || '/'
        window.location.href = `${protocol}//${host}:8083${sub}`
        return
      }
    }

    // Limpeza de prefixo quando já se está na porta dedicada
    let cleanTo = to
    if (port === '8081') {
      if (cleanTo === '/usuario' || cleanTo === '/') cleanTo = '/'
      else if (cleanTo.startsWith('/usuario/')) cleanTo = cleanTo.replace('/usuario', '')
    } else if (port === '8082') {
      if (cleanTo === '/motorista' || cleanTo === '/') cleanTo = '/'
      else if (cleanTo.startsWith('/motorista/')) cleanTo = cleanTo.replace('/motorista', '')
    } else if (port === '8083') {
      if (cleanTo === '/administracao' || cleanTo === '/') cleanTo = '/'
      else if (cleanTo.startsWith('/administracao/')) cleanTo = cleanTo.replace('/administracao', '')
    }

    if (cleanTo.startsWith('/')) {
      window.history.pushState({}, '', cleanTo)
    } else {
      window.location.hash = cleanTo
    }
    setRoute(parseRoute())
    window.scrollTo(0, 0)
  }

  function handleGoHome() {
    const port = window.location.port
    const host = window.location.hostname
    const protocol = window.location.protocol
    if (port === '8081' || port === '8082' || port === '8083') {
      window.location.href = `${protocol}//${host}:8080/`
    } else {
      navigateTo('/')
    }
  }

  // Polling backend telemetries
  useEffect(() => {
    let active = true
    let timer
    const controller = new AbortController()

    async function poll() {
      try {
        const response = await fetch('/api/fleet', { signal: controller.signal })
        if (!response.ok) throw new Error()
        const result = await response.json()
        if (active) setSnapshot(result)
      } catch {
        if (active) setSnapshot(old => ({ ...old, source: 'offline' }))
      } finally {
        if (active) {
          setNow(seconds())
          timer = setTimeout(poll, 3000)
        }
      }
    }
    poll()
    return () => {
      active = false
      clearTimeout(timer)
      controller.abort()
    }
  }, [])

  // Auto-sync offline queues when online
  useEffect(() => {
    async function handleSync() {
      const res = await flushQueues(token, send)
      const pendingP = getOfflinePositions().length
      const pendingI = getOfflineIncidents().length
      setOfflineCount(pendingP + pendingI)
    }
    window.addEventListener('online', handleSync)
    handleSync()
    return () => window.removeEventListener('online', handleSync)
  }, [token])

  // Real GPS tracking
  useEffect(() => {
    if (!tracking) return
    let active = true
    let last = 0

    const watch = navigator.geolocation.watchPosition(
      async position => {
        if (!active || Date.now() - last < 3000) return
        last = Date.now()
        const { latitude, longitude } = position.coords
        const posPayload = {
          vehicle: currentDriver.vehicle,
          route: line,
          latitude,
          longitude,
          timestamp: seconds(),
        }

        try {
          if (navigator.onLine) {
            await send('positions', posPayload, token)
            if (active) setFeedback('Posição transmitida via GPS.')
          } else {
            enqueuePosition(posPayload)
            setOfflineCount(c => c + 1)
            if (active) setFeedback('Sem conexão. Posição salva na fila local.')
          }
        } catch {
          enqueuePosition(posPayload)
          setOfflineCount(c => c + 1)
        }
      },
      error => {
        if (active) {
          setFeedback(error.message || 'GPS indisponível no dispositivo.')
          setTracking(false)
        }
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 12000 }
    )

    return () => {
      active = false
      navigator.geolocation.clearWatch(watch)
    }
  }, [tracking, currentDriver, token])

  // Incident reporting handler
  async function handleReportIncident({ vehicle, kind, note }) {
    const focused = snapshot.positions.find(p => p.vehicle === vehicle)
    const [lat, lon] = (focused && [focused.latitude, focused.longitude]) || pointAt(total * 0.4)
    const incidentPayload = {
      vehicle,
      route: line,
      latitude: lat,
      longitude: lon,
      timestamp: seconds(),
      kind,
      note,
    }

    setSending(true)
    try {
      if (navigator.onLine) {
        await send('alerts', incidentPayload, token)
        setFeedback('Ocorrência transmitida com sucesso.')
      } else {
        enqueueIncident(incidentPayload)
        setOfflineCount(c => c + 1)
        setFeedback('Sem conexão. Ocorrência armazenada na fila local e será transmitida assim que a rede voltar.')
      }
    } catch (err) {
      enqueueIncident(incidentPayload)
      setOfflineCount(c => c + 1)
      setFeedback('Falha de envio. Salvo na fila local.')
    } finally {
      setSending(false)
    }
  }

  // Simulated test position sender
  async function handleSendTestPosition() {
    setSending(true)
    const vehicleObj = fleet.find(item => item.id === currentDriver.vehicle) || fleet[0]
    const [latitude, longitude] = pointAt(total * vehicleObj.offset)
    const posPayload = {
      vehicle: currentDriver.vehicle,
      route: line,
      latitude,
      longitude,
      timestamp: seconds(),
    }
    try {
      await send('positions', posPayload, token)
      setFeedback(`Posição de teste enviada para ${currentDriver.vehicle}.`)
    } catch (error) {
      setFeedback(error.message)
    } finally {
      setSending(false)
    }
  }

  const positions = snapshot.positions.filter(item => fleet.some(v => v.id === item.vehicle))
  const alerts = (snapshot.alerts || []).filter(alert => now - alert.timestamp < 86400)

  // ==========================================
  // RENDER 01: PORTAL INICIAL (ROTA: /)
  // ==========================================
  if (route.area === 'portal') {
    return (
      <PortalView 
        onNavigate={navigateTo} 
        snapshot={snapshot}
        activeVehiclesCount={positions.length}
      />
    )
  }

  // ==========================================
  // RENDER 02: ÁREA DO PASSAGEIRO (ROTA: /usuario)
  // ==========================================
  if (route.area === 'passenger') {
    let sub = route.sub
    let lineId = 'UT-01'
    let busId = 'UT-101'

    if (sub.startsWith('linhas/')) {
      lineId = sub.replace('linhas/', '')
      sub = 'linha-detalhe'
    } else if (sub.startsWith('onibus/')) {
      busId = sub.replace('onibus/', '')
      sub = 'onibus-detalhe'
    }

    return (
      <PassengerLayout 
        currentSubpage={sub} 
        onNavigate={navigateTo} 
        onGoHome={handleGoHome}
      >
        {(sub === 'home' || sub === '') && (
          <PassengerHome 
            positions={positions} 
            alerts={alerts} 
            now={now} 
            onNavigate={navigateTo} 
          />
        )}
        {(sub === 'mapa' || sub === 'navegacao') && (
          <PassengerNavigation
            positions={positions}
            alerts={alerts}
            now={now}
            onNavigate={navigateTo}
          />
        )}
        {sub === 'linhas' && <PassengerLines onNavigate={navigateTo} />}
        {sub === 'linha-detalhe' && (
          <PassengerLineDetail 
            lineId={lineId} 
            onNavigate={navigateTo} 
            positions={positions} 
            now={now} 
          />
        )}
        {sub === 'onibus-detalhe' && (
          <PassengerBusDetail 
            busId={busId} 
            onNavigate={navigateTo} 
            positions={positions} 
            now={now} 
            alerts={alerts} 
          />
        )}
        {sub === 'proximos' && (
          <PassengerNearby 
            positions={positions} 
            now={now} 
            onNavigate={navigateTo} 
          />
        )}
        {sub === 'planejar' && <PassengerPlanner onNavigate={navigateTo} />}
        {sub === 'alertas' && <PassengerAlerts alerts={alerts} />}
        {sub === 'favoritos' && <PassengerFavorites onNavigate={navigateTo} />}
      </PassengerLayout>
    )
  }

  // ==========================================
  // RENDER 03: ÁREA DO MOTORISTA (ROTA: /motorista)
  // ==========================================
  if (route.area === 'driver') {
    const sub = route.sub || 'home'

    return (
      <DriverLayout 
        currentSubpage={sub} 
        onNavigate={navigateTo} 
        onGoHome={handleGoHome}
        currentDriver={currentDriver}
        tripActive={tripActive}
        tracking={tracking}
        offlineCount={offlineCount}
      >
        {sub === 'home' && (
          <DriverHome 
            currentDriver={currentDriver} 
            tripActive={tripActive} 
            onToggleTrip={() => setTripActive(!tripActive)} 
            tracking={tracking} 
            onToggleTracking={() => setTracking(!tracking)} 
            onNavigate={navigateTo}
            onSendTestPosition={handleSendTestPosition}
          />
        )}
        {sub === 'navegacao' && (
          <DriverNavigation 
            currentDriver={currentDriver} 
            positions={positions} 
            alerts={alerts} 
          />
        )}
        {(sub === 'escala' || sub === 'horarios') && (
          <DriverSchedule 
            currentDriver={currentDriver} 
            onNavigate={navigateTo} 
          />
        )}
        {(sub === 'avisos' || sub === 'ocorrencias') && (
          <DriverIncidentList 
            alerts={alerts} 
            onNavigate={navigateTo} 
          />
        )}
        {sub === 'ocorrencias/nova' && (
          <DriverNewIncident 
            currentDriver={currentDriver} 
            onReport={handleReportIncident} 
            onNavigate={navigateTo} 
          />
        )}
        {sub === 'conexao' && (
          <DriverConnectivity
            currentDriver={currentDriver}
            tracking={tracking}
            onToggleTracking={() => setTracking(!tracking)}
            onSendTestPosition={handleSendTestPosition}
            offlineCount={offlineCount}
            onSyncQueue={() => flushQueues(token, send)}
            onNavigate={navigateTo}
          />
        )}
        {sub === 'perfil' && (
          <DriverProfile 
            currentDriver={currentDriver} 
            onSelectDriver={id => setCurrentDriver(driversList.find(d => d.id === id))}
            offlineCount={offlineCount}
            onSyncQueue={() => flushQueues(token, send)}
            onNavigate={navigateTo}
          />
        )}
      </DriverLayout>
    )
  }

  // ==========================================
  // RENDER 04: CENTRAL ADMINISTRATIVA (ROTA: /administracao)
  // ==========================================
  const adminPage = route.sub || 'visao'

  return (
    <div className="app-shell">
      <Sidebar 
        activePage={adminPage} 
        setActivePage={page => navigateTo(`/administracao/${page}`)} 
        collapsed={collapsed} 
        setCollapsed={setCollapsed} 
        onGoHome={handleGoHome}
      />

      <div className={`app-main ${collapsed ? 'expanded' : ''}`}>
        <Header 
          snapshot={snapshot} 
          alertsCount={alerts.length} 
          onOpenAlerts={() => navigateTo('/administracao/alertas')} 
          onOpenSettings={() => navigateTo('/administracao/configuracoes')} 
          onToggleSidebar={() => setCollapsed(!collapsed)}
        />

        <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {adminPage === 'visao' && (
            <OperationView 
              snapshot={snapshot}
              positions={positions}
              alerts={alerts}
              selected={selectedVehicle}
              onSelectVehicle={setSelectedVehicle}
              now={now}
              onOpenNewIncident={() => navigateTo('/administracao/ocorrencias')}
              onOpenAlerts={() => navigateTo('/administracao/alertas')}
            />
          )}

          {adminPage === 'monitoramento' && (
            <MonitoringView 
              positions={positions} 
              now={now} 
              snapshot={snapshot} 
            />
          )}

          {adminPage === 'frota' && (
            <FleetView 
              positions={positions} 
              now={now} 
              selected={selectedVehicle} 
              onSelectVehicle={setSelectedVehicle} 
            />
          )}

          {adminPage === 'motoristas' && <AdminDrivers />}
          {adminPage === 'veiculos' && <AdminVehicles positions={positions} now={now} />}
          {adminPage === 'linhas' && <AdminLines />}
          {adminPage === 'moderacao' && <AdminIncidentModeration alerts={alerts} />}
          {adminPage === 'simulador' && <AdminSimulator positions={positions} now={now} />}

          {adminPage === 'rotas' && <RoutesView />}
          {adminPage === 'terminais' && (
            <StopsView 
              positions={positions} 
              now={now} 
              snapshot={snapshot} 
              alerts={alerts} 
            />
          )}

          {adminPage === 'ocorrencias' && (
            <IncidentsView 
              alerts={alerts}
              positions={positions}
              token={token}
              onReportIncident={handleReportIncident}
              sending={sending}
              feedback={feedback}
            />
          )}

          {adminPage === 'indicadores' && <IndicatorsView />}
          {adminPage === 'qualidade' && <QualityView />}
          {adminPage === 'infraestrutura' && <InfrastructureView snapshot={snapshot} />}
          {adminPage === 'laboratorio' && (
            <LabView 
              token={token}
              setToken={setToken}
              now={now}
              tracking={tracking}
              setTracking={setTracking}
              testPosition={handleSendTestPosition}
              feedback={feedback}
              sending={sending}
            />
          )}
          {adminPage === 'relatorios' && <ReportsView positions={positions} alerts={alerts} />}
          {adminPage === 'alertas' && <AlertsView alerts={alerts} />}
          {adminPage === 'configuracoes' && <SettingsView token={token} setToken={setToken} />}
        </main>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
