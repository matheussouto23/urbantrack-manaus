import { Route, MapPin, Navigation, Info } from 'lucide-react'
import { path, stops, total, line } from '../route'

export default function RoutesView() {
  const lengthKm = (total / 1000).toFixed(2)

  return (
    <div className="page-content">
      <div className="page-header-row">
        <div>
          <h2><Route size={24} style={{ color: 'var(--primary-bright)' }} /> Rotas e Corredores de Manaus</h2>
          <p>Estrutura viária do Corredor Norte–Centro e sequenciamento de paradas</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '16px' }}>
        <div className="dashboard-card">
          <small style={{ color: 'var(--text-secondary)' }}>Extensão Total</small>
          <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
            {lengthKm} km
          </div>
          <span style={{ fontSize: '11px', color: 'var(--accent)' }}>Corredor Norte–Centro</span>
        </div>

        <div className="dashboard-card">
          <small style={{ color: 'var(--text-secondary)' }}>Terminais e Paradas</small>
          <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
            {stops.length} estações
          </div>
          <span style={{ fontSize: '11px', color: 'var(--success)' }}>T3 Cidade Nova até Teatro Amazonas</span>
        </div>

        <div className="dashboard-card">
          <small style={{ color: 'var(--text-secondary)' }}>Velocidade Regulamentar</small>
          <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
            24 km/h
          </div>
          <span style={{ fontSize: '11px', color: 'var(--warning)' }}>Faixa exclusiva prioritária</span>
        </div>
      </div>

      <div className="dashboard-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Seq.</th>
                <th>Estação / Parada</th>
                <th>Coordenadas (Lat, Lon)</th>
                <th>Tipo de Conexão</th>
              </tr>
            </thead>
            <tbody>
              {stops.map((stop, idx) => (
                <tr key={stop.name}>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{idx + 1}</td>
                  <td style={{ fontWeight: 600 }}>{stop.name}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>
                    {stop.coords[0].toFixed(4)}, {stop.coords[1].toFixed(4)}
                  </td>
                  <td>
                    {idx === 0 ? 'Terminal de Integração T3' : idx === 6 ? 'Terminal Histórico Centro' : 'Parada em Nível com Abrigo'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
