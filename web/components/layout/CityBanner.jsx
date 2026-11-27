import { MapPin, Route, ArrowDownRight } from 'lucide-react'

export default function CityBanner() {
  return (
    <section className="city-banner">
      <div className="city-banner-text">
        <div className="eyebrow">
          <MapPin size={13} style={{ color: 'var(--accent)' }} />
          <span>MANAUS / AM</span>
        </div>
        <h1>
          Visão da operação <span className="dot">●</span>
        </h1>
        <p>Acompanhe a frota e as ocorrências no corredor de Manaus.</p>
      </div>

      <div className="city-banner-badge">
        <Route size={20} className="badge-icon" />
        <div className="badge-meta">
          <small>LINHA DE TESTE · UT-01</small>
          <strong>
            Cidade Nova <ArrowDownRight size={14} style={{ color: 'var(--primary-bright)' }} /> Centro
          </strong>
        </div>
      </div>
    </section>
  )
}
