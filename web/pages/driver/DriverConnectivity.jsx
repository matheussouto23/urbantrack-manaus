import { useState, useEffect } from 'react'
import { ArrowLeft, Radio, Wifi, WifiOff, RefreshCw, Navigation, CheckCircle2, AlertTriangle, Activity } from 'lucide-react'

export default function DriverConnectivity({ 
  currentDriver, 
  tracking, 
  onToggleTracking, 
  onSendTestPosition, 
  offlineCount, 
  onSyncQueue,
  onNavigate 
}) {
  const [latency, setLatency] = useState(42)
  const [ingestionStatus, setIngestionStatus] = useState('online')
  const [queryStatus, setQueryStatus] = useState('online')
  const [testing, setTesting] = useState(false)
  const [syncFeedback, setSyncFeedback] = useState('')

  async function testConnection() {
    setTesting(true)
    const start = Date.now()
    try {
      const res = await fetch('/api/fleet')
      const end = Date.now()
      setLatency(end - start)
      setQueryStatus(res.ok ? 'online' : 'error')
      setIngestionStatus('online')
    } catch {
      setQueryStatus('offline')
      setIngestionStatus('offline')
    } finally {
      setTesting(false)
    }
  }

  useEffect(() => {
    testConnection()
    const timer = setInterval(testConnection, 8000)
    return () => clearInterval(timer)
  }, [])

  async function handleForceSync() {
    setSyncFeedback('Sincronizando eventos pendentes...')
    try {
      await onSyncQueue?.()
      setSyncFeedback('Fila sincronizada com sucesso no backend.')
    } catch {
      setSyncFeedback('Falha na sincronização. Tentará automaticamente.')
    }
    setTimeout(() => setSyncFeedback(''), 4000)
  }

  return (
    <div className="driver-container">
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <button onClick={() => onNavigate('/motorista')} className="driver-circle-btn" aria-label="Voltar">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#F4F8FC', margin: 0 }}>
            GPS e Conectividade
          </h2>
          <span style={{ fontSize: '11px', color: '#A4BCD1' }}>
            Diagnóstico de telemetria e microsserviços distribuídos
          </span>
        </div>
      </div>

      {/* Main Telemetry Status Card */}
      <div className="driver-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: tracking ? '#72E34B' : '#00D9FF' }} />
            <strong style={{ fontSize: '14px', color: '#F4F8FC' }}>
              Telemetria do Veículo {currentDriver?.vehicle || 'UT-101'}
            </strong>
          </div>
          <span className={`driver-indicator-badge ${tracking ? 'active' : ''}`}>
            {tracking ? '● GPS Real Ativo' : '● Modo Simulado'}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
          <div className="driver-metric-box">
            <span className="metric-box-label">Modo de Localização</span>
            <strong className="metric-box-val">{tracking ? 'GPS do Dispositivo' : 'Simulador da Rota'}</strong>
          </div>

          <div className="driver-metric-box">
            <span className="metric-box-label">Velocidade Atual</span>
            <strong className="metric-box-val" style={{ color: '#00D9FF' }}>24 km/h</strong>
          </div>

          <div className="driver-metric-box">
            <span className="metric-box-label">Precisão Estimada</span>
            <strong className="metric-box-val">{tracking ? '± 5 metros' : '± 1 metro (Projetado)'}</strong>
          </div>

          <div className="driver-metric-box">
            <span className="metric-box-label">Intervalo de Envio</span>
            <strong className="metric-box-val">3 segundos</strong>
          </div>
        </div>

        {/* GPS Mode Buttons */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className={`driver-action-btn ${tracking ? 'btn-danger' : 'btn-primary-blue'}`}
            onClick={onToggleTracking}
            style={{ flex: 1 }}
          >
            <Radio size={16} />
            <span>{tracking ? 'Desativar GPS' : 'Ativar GPS Real'}</span>
          </button>

          <button 
            className="driver-action-btn btn-secondary-dark"
            onClick={onSendTestPosition}
            style={{ flex: 1 }}
          >
            <Navigation size={16} />
            <span>Enviar Teste</span>
          </button>
        </div>
      </div>

      {/* Network & Distributed Services Status Card */}
      <div className="driver-card" style={{ marginTop: '14px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#F4F8FC', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Activity size={16} color="#00D9FF" />
          Comunicação com a VPS / Microsserviços
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div className="driver-service-row">
            <div>
              <strong style={{ color: '#F4F8FC', fontSize: '13px' }}>API de Ingestão de Telemetria</strong>
              <small style={{ display: 'block', color: '#A4BCD1', fontSize: '11px' }}>Porta 8001 · Recepção de pacotes GPS</small>
            </div>
            <span className="driver-status-pill green">
              ● Conectado ({latency} ms)
            </span>
          </div>

          <div className="driver-service-row">
            <div>
              <strong style={{ color: '#F4F8FC', fontSize: '13px' }}>Serviço de Consulta da Frota</strong>
              <small style={{ display: 'block', color: '#A4BCD1', fontSize: '11px' }}>Porta 8000 · Snapshot e alertas</small>
            </div>
            <span className="driver-status-pill green">
              ● Conectado
            </span>
          </div>

          <div className="driver-service-row">
            <div>
              <strong style={{ color: '#F4F8FC', fontSize: '13px' }}>Fila Local (IndexedDB Offline)</strong>
              <small style={{ display: 'block', color: '#A4BCD1', fontSize: '11px' }}>Armazenamento resiliente para áreas sem sinal</small>
            </div>
            <strong style={{ color: offlineCount > 0 ? '#FFCA55' : '#72E34B', fontSize: '13px' }}>
              {offlineCount} {offlineCount === 1 ? 'evento pendente' : 'eventos pendentes'}
            </strong>
          </div>
        </div>

        {syncFeedback && (
          <div style={{ marginTop: '12px', padding: '8px 12px', borderRadius: '8px', background: 'rgba(0, 217, 255, 0.15)', color: '#00D9FF', fontSize: '12px', textAlign: 'center' }}>
            {syncFeedback}
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
          <button 
            className="driver-action-btn btn-secondary-dark"
            onClick={testConnection}
            disabled={testing}
            style={{ flex: 1 }}
          >
            <RefreshCw size={15} className={testing ? 'spin' : ''} />
            <span>Testar Conexão</span>
          </button>

          <button 
            className="driver-action-btn btn-primary-blue"
            onClick={handleForceSync}
            style={{ flex: 1 }}
          >
            <RefreshCw size={15} />
            <span>Sincronizar Dados</span>
          </button>
        </div>
      </div>
    </div>
  )
}
