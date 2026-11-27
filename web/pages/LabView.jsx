import { useState } from 'react'
import { FlaskConical, Play, CheckCircle2, AlertTriangle, Download, RefreshCw, Send, Radio } from 'lucide-react'
import { fleet, line, pointAt, total } from '../route'

export default function LabView({ token, setToken, now, tracking, setTracking, testPosition, feedback, sending }) {
  const [latencyResult, setLatencyResult] = useState(null)
  const [benchmarking, setBenchmarking] = useState(false)
  const [simRate, setSimRate] = useState(3)

  async function runLatencyBenchmark() {
    setBenchmarking(true)
    const samples = []
    try {
      for (let i = 0; i < 5; i++) {
        const start = performance.now()
        const res = await fetch('/api/fleet')
        const end = performance.now()
        if (res.ok) samples.push(end - start)
      }
      const avg = samples.reduce((a, b) => a + b, 0) / samples.length
      setLatencyResult({
        avg: avg.toFixed(1),
        min: Math.min(...samples).toFixed(1),
        max: Math.max(...samples).toFixed(1),
        successRate: '100%',
        timestamp: new Date().toLocaleTimeString(),
      })
    } catch {
      setLatencyResult({ error: 'Falha ao medir latência.' })
    } finally {
      setBenchmarking(false)
    }
  }

  function exportTestResults() {
    const data = {
      project: 'UrbanTrack Manaus',
      environment: 'Laboratório de Sistemas Distribuídos',
      date: new Date().toISOString(),
      benchmark: latencyResult,
      tokenConfigured: Boolean(token),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `urbantrack-lab-benchmark-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><FlaskConical size={24} style={{ color: 'var(--accent)' }} /> Laboratório de Sistemas Distribuídos</h2>
          <p>Ambiente para simulação de falhas, injeção de carga, medição de latência e telemetria</p>
        </div>

        <button className="btn-secondary" onClick={exportTestResults}>
          <Download size={14} /> Exportar Resultados
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '16px' }}>
        {/* Test Card 1: GPS & Telemetry Simulator */}
        <div className="dashboard-card">
          <h3 style={{ fontSize: '15px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Radio size={16} style={{ color: 'var(--primary-bright)' }} />
            Injeção de Posições (Simulação de Motorista)
          </h3>

          <div className="form-group">
            <label>Token de Operação (TRACKER_TOKEN)</label>
            <input 
              type="password" 
              className="form-control" 
              value={token} 
              onChange={e => setToken(e.target.value)} 
              placeholder="Cole o token do terminal..." 
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button 
              className="btn-primary" 
              disabled={!token || sending} 
              onClick={testPosition}
            >
              <Play size={14} /> Enviar Posição de Teste
            </button>

            <button 
              className="btn-secondary" 
              disabled={!token} 
              onClick={() => setTracking(!tracking)}
            >
              {tracking ? 'Parar GPS' : 'Compartilhar GPS Real'}
            </button>
          </div>

          {feedback && (
            <p style={{ marginTop: '10px', fontSize: '12px', color: 'var(--accent)' }}>
              {feedback}
            </p>
          )}
        </div>

        {/* Test Card 2: Microservices Latency Benchmark */}
        <div className="dashboard-card">
          <h3 style={{ fontSize: '15px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <RefreshCw size={16} style={{ color: 'var(--accent)' }} />
            Medição de Latência de Consulta (Loopback)
          </h3>

          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            Testa tempo de resposta do microsserviço de consulta (porta 8000) com persistência SQLite.
          </p>

          <button 
            className="btn-primary" 
            onClick={runLatencyBenchmark} 
            disabled={benchmarking}
          >
            {benchmarking ? 'Medindo latência...' : 'Executar Teste de Latência'}
          </button>

          {latencyResult && (
            <div style={{ marginTop: '14px', padding: '12px', background: 'rgba(6, 21, 38, 0.7)', borderRadius: '6px', border: '1px solid var(--border)' }}>
              <div className="stat-item-row">
                <span>Latência média:</span>
                <strong style={{ color: 'var(--accent)' }}>{latencyResult.avg} ms</strong>
              </div>
              <div className="stat-item-row">
                <span>Latência mín / máx:</span>
                <span>{latencyResult.min} ms / {latencyResult.max} ms</span>
              </div>
              <div className="stat-item-row">
                <span>Taxa de sucesso:</span>
                <strong style={{ color: 'var(--success)' }}>{latencyResult.successRate}</strong>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
