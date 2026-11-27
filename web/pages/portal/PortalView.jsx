import { Users, Bus, ShieldCheck, ArrowRight, MapPin, Radio, Clock, Shield } from 'lucide-react'

export default function PortalView({ onNavigate, snapshot, activeVehiclesCount }) {
  const isHealthy = snapshot.source === 'live'

  return (
    <div className="portal-container">
      {/* Background glow and subtle mesh */}
      <div className="portal-hero-backdrop" />

      {/* Header */}
      <header className="portal-header">
        <div className="portal-brand">
          <img src="/assets/branding/logo-icon.svg" alt="UrbanTrack" width={38} height={38} />
          <div>
            <span className="portal-brand-title">UrbanTrack</span>
            <span className="portal-brand-subtitle">MANAUS</span>
          </div>
        </div>

        <div className="portal-status-pill">
          <span className="dot" style={{ backgroundColor: isHealthy ? '#83E85A' : '#FACC55' }} />
          <span>{isHealthy ? 'Operação em Tempo Real' : 'Consulta com Cópia Local'}</span>
        </div>
      </header>

      {/* Hero Section */}
      <main className="portal-main">
        <div className="portal-hero-text">
          <div className="eyebrow" style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>
            <MapPin size={15} /> SISTEMA INTEGRADO DE TRANSPORTE · MANAUS / AM
          </div>
          <h1 className="portal-headline">
            Mobilidade inteligente conectada ao <span className="highlight">coração da Amazônia</span>.
          </h1>
          <p className="portal-subheadline">
            Plataforma de rastreamento em tempo real, telemetria veicular e central de controle operacional para passageiros, motoristas e gestores do transporte público de Manaus.
          </p>
        </div>

        {/* 3 Main Choice Cards */}
        <div className="portal-cards-grid">
          {/* Card 1: Passageiro */}
          <div className="portal-role-card passenger" onClick={() => onNavigate('/usuario')} role="button" tabIndex={0}>
            <div className="card-top-icon-wrapper passenger">
              <Users size={28} />
            </div>
            <span className="role-tag passenger">Sistema do Passageiro · Porta 8081</span>
            <h2>Sou passageiro</h2>
            <p>
              Acompanhe seu ônibus em tempo real, consulte previsões de chegada no ponto, encontre linhas e itinerários e receba alertas de trânsito.
            </p>
            <button className="portal-action-btn passenger">
              <span>Abrir Sistema (Porta 8081)</span>
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Card 2: Motorista */}
          <div className="portal-role-card driver" onClick={() => onNavigate('/motorista')} role="button" tabIndex={0}>
            <div className="card-top-icon-wrapper driver">
              <Bus size={28} />
            </div>
            <span className="role-tag driver">Cockpit do Motorista · Porta 8082</span>
            <h2>Sou motorista</h2>
            <p>
              Acesse sua escala de trabalho diária, acompanhe a rota no mapa de navegação, transmita seu GPS e comunique ocorrências na via.
            </p>
            <button className="portal-action-btn driver">
              <span>Abrir Sistema (Porta 8082)</span>
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Card 3: Administração */}
          <div className="portal-role-card admin" onClick={() => onNavigate('/administracao')} role="button" tabIndex={0}>
            <div className="card-top-icon-wrapper admin">
              <ShieldCheck size={28} />
            </div>
            <span className="role-tag admin">Centro de Operações · Porta 8083</span>
            <h2>Administração</h2>
            <p>
              Central de operações com maquete tridimensional de Manaus, monitoramento de telemetria, moderação de incidentes e laboratório de sistemas distribuídos.
            </p>
            <button className="portal-action-btn admin">
              <span>Abrir Sistema (Porta 8083)</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Real-time stats footer */}
        <div className="portal-footer-stats">
          <div className="portal-stat-chip">
            <Radio size={15} style={{ color: 'var(--accent)' }} />
            <span><strong>{activeVehiclesCount || 3}</strong> veículos em monitoramento</span>
          </div>
          <div className="portal-stat-chip">
            <Bus size={15} style={{ color: 'var(--primary-bright)' }} />
            <span><strong>Corredor Norte–Centro</strong> ativo</span>
          </div>
          <div className="portal-stat-chip">
            <Shield size={15} style={{ color: 'var(--success)' }} />
            <span>Sistemas Distribuídos · Tolerância a Falhas</span>
          </div>
        </div>
      </main>
    </div>
  )
}
