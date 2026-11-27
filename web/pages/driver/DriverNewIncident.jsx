import { useState } from 'react'
import { ArrowLeft, Send, AlertTriangle, CheckCircle2, Camera, MapPin, Bus, User, Shield } from 'lucide-react'

const categories = [
  { id: 'collision', label: 'Acidente', icon: '💥' },
  { id: 'congestion', label: 'Trânsito', icon: '🚗' },
  { id: 'breakdown', label: 'Pane mecânica', icon: '⚠️' },
  { id: 'obstruction', label: 'Bloqueio', icon: '🚧' },
  { id: 'alagamento', label: 'Alagamento', icon: '🌧️' },
  { id: 'outros', label: 'Outros', icon: '⚠️' },
]

export default function DriverNewIncident({ currentDriver, onReport, onNavigate }) {
  // Check if a category was passed in URL search params (e.g. ?cat=collision)
  const urlParams = new URLSearchParams(window.location.search)
  const initialCat = urlParams.get('cat') || 'collision'

  const [selectedCat, setSelectedCat] = useState(initialCat)
  const [severity, setSeverity] = useState('moderate') // low, moderate, critical
  const [note, setNote] = useState('')
  const [photoAdded, setPhotoAdded] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)

    try {
      await onReport({
        vehicle: currentDriver?.vehicle || 'UT-101',
        kind: selectedCat,
        severity,
        note: note.trim() || `Ocorrência de ${selectedCat} comunicada pelo condutor.`,
      })
      setSubmitted(true)
      setTimeout(() => {
        onNavigate('/motorista/avisos')
      }, 1500)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="driver-container">
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
        <button onClick={() => onNavigate('/motorista')} className="driver-circle-btn" aria-label="Voltar">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#F4F8FC', margin: 0 }}>
            Reportar Ocorrência na Via
          </h2>
          <span style={{ fontSize: '11px', color: '#A4BCD1' }}>
            Comunique rapidamente qualquer incidente com o veículo parado
          </span>
        </div>
      </div>

      {submitted ? (
        <div className="driver-card" style={{ textAlign: 'center', padding: '36px 20px', borderRadius: '18px' }}>
          <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: 'rgba(114, 227, 75, 0.15)', color: '#72E34B', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px auto' }}>
            <CheckCircle2 size={34} />
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#F4F8FC' }}>
            Ocorrência Transmitida!
          </h3>
          <p style={{ fontSize: '13px', color: '#A4BCD1', marginTop: '6px', lineHeight: 1.4 }}>
            O evento foi registrado com sucesso. A central de operações e os motoristas do corredor foram notificados.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* 1. Category Selection */}
          <div className="driver-card">
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#F4F8FC', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '10px' }}>
              Selecione a Situação Encontrada
            </label>

            <div className="driver-category-selector-grid">
              {categories.map(c => (
                <button
                  type="button"
                  key={c.id}
                  className={`driver-cat-option-btn ${selectedCat === c.id ? 'active' : ''}`}
                  onClick={() => setSelectedCat(c.id)}
                >
                  <span className="cat-option-icon">{c.icon}</span>
                  <span className="cat-option-text">{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Severity Level */}
          <div className="driver-card">
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#F4F8FC', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '10px' }}>
              Nível de Gravidade
            </label>

            <div style={{ display: 'flex', gap: '8px' }}>
              {[
                { id: 'low', label: 'Baixa', color: '#72E34B' },
                { id: 'moderate', label: 'Moderada', color: '#FFCA55' },
                { id: 'critical', label: 'Crítica', color: '#FF4D62' },
              ].map(s => (
                <button
                  type="button"
                  key={s.id}
                  className={`driver-severity-btn ${severity === s.id ? 'active' : ''}`}
                  style={{ '--sev-color': s.color }}
                  onClick={() => setSeverity(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Auto-filled Context & Location */}
          <div className="driver-card" style={{ fontSize: '12px' }}>
            <span style={{ fontSize: '11px', color: '#A4BCD1', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '8px' }}>
              Dados Automáticos da Viagem
            </span>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div className="stat-item-row dark">
                <span>Localização GPS:</span>
                <strong style={{ color: '#00D9FF' }}>Av. Djalma Batista (Corredor Norte–Centro)</strong>
              </div>
              <div className="stat-item-row dark">
                <span>Veículo / Linha:</span>
                <strong>{currentDriver?.vehicle || 'UT-101'} · Linha UT-01</strong>
              </div>
              <div className="stat-item-row dark">
                <span>Condutor responsável:</span>
                <strong>{currentDriver?.name || 'Carlos'}</strong>
              </div>
            </div>
          </div>

          {/* 4. Additional Note */}
          <div className="driver-card">
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#F4F8FC', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '8px' }}>
              Descrição Adicional (Opcional)
            </label>
            <textarea
              className="driver-textarea"
              rows={3}
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Ex: Faixa exclusiva bloqueada no sentido Centro. Recomenda-se desvio pela pista lateral."
              maxLength={240}
            />

            {/* Photo Attachment button */}
            <div style={{ marginTop: '10px' }}>
              <button
                type="button"
                className={`driver-photo-attach-btn ${photoAdded ? 'has-photo' : ''}`}
                onClick={() => setPhotoAdded(!photoAdded)}
              >
                <Camera size={16} />
                <span>{photoAdded ? 'Foto Anexada (registro_ocorrencia.jpg) ✓' : 'Adicionar Foto (Opcional)'}</span>
              </button>
            </div>
          </div>

          {/* 5. Submit Button */}
          <button 
            type="submit" 
            className="driver-primary-button" 
            disabled={loading}
          >
            <Send size={18} />
            <span>{loading ? 'Transmitindo...' : 'ENVIAR OCORRÊNCIA AGORA'}</span>
          </button>
        </form>
      )}
    </div>
  )
}
