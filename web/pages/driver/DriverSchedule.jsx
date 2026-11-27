import { useState } from 'react'
import { Calendar, Clock, ChevronLeft, ChevronRight, CheckCircle2, Play, Bus, MapPin, ArrowRight } from 'lucide-react'
import { initialTrips } from '../../data/transitData'

export default function DriverSchedule({ currentDriver, onNavigate }) {
  const [selectedDay, setSelectedDay] = useState('26 de novembro')
  const [selectedTripDetails, setSelectedTripDetails] = useState(null)

  const scheduleTrips = [
    {
      id: 'TRIP-01',
      time: '08:00',
      endTime: '08:52',
      line: 'Linha UT-01',
      origin: 'Cidade Nova (T3)',
      destination: 'Centro Histórico',
      vehicle: currentDriver?.vehicle || 'UT-101',
      status: 'completed',
      statusLabel: 'Concluída',
      duration: '52 min',
      distance: '11.0 km',
    },
    {
      id: 'TRIP-02',
      time: '10:00',
      endTime: '10:52',
      line: 'Linha UT-01',
      origin: 'Cidade Nova (T3)',
      destination: 'Centro Histórico',
      vehicle: currentDriver?.vehicle || 'UT-101',
      status: 'active',
      statusLabel: 'Em andamento',
      duration: '52 min',
      distance: '11.0 km',
    },
    {
      id: 'TRIP-03',
      time: '12:00',
      endTime: '12:55',
      line: 'Linha UT-01',
      origin: 'Centro Histórico',
      destination: 'Cidade Nova (T3)',
      vehicle: currentDriver?.vehicle || 'UT-101',
      status: 'scheduled',
      statusLabel: 'Programada',
      duration: '55 min',
      distance: '11.0 km',
    },
    {
      id: 'TRIP-04',
      time: '14:00',
      endTime: '14:52',
      line: 'Linha UT-01',
      origin: 'Cidade Nova (T3)',
      destination: 'Centro Histórico',
      vehicle: currentDriver?.vehicle || 'UT-101',
      status: 'scheduled',
      statusLabel: 'Programada',
      duration: '52 min',
      distance: '11.0 km',
    },
  ]

  return (
    <div className="driver-container">
      {/* 1. Header with Daily Summary */}
      <div className="driver-card driver-schedule-summary-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div>
            <span className="driver-eyebrow">AGENDA OPERACIONAL</span>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#F4F8FC', margin: 0 }}>
              Minha Escala
            </h2>
            <span style={{ fontSize: '11px', color: '#A4BCD1' }}>
              Quinta-feira, 26 de novembro · Fuso AMT (-04:00)
            </span>
          </div>

          {/* Date Selector Navigation */}
          <div className="driver-date-picker-pills">
            <button className="date-nav-arrow" title="Dia anterior">
              <ChevronLeft size={16} />
            </button>
            <span className="date-current-label">Hoje</span>
            <button className="date-nav-arrow" title="Próximo dia">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* 3 Summary Badges */}
        <div className="schedule-metrics-row">
          <div className="schedule-metric-box">
            <span className="metric-num">04</span>
            <span className="metric-text">Viagens</span>
          </div>
          <div className="schedule-metric-box">
            <span className="metric-num" style={{ color: '#72E34B' }}>01</span>
            <span className="metric-text">Concluída</span>
          </div>
          <div className="schedule-metric-box">
            <span className="metric-num" style={{ color: '#00D9FF' }}>03</span>
            <span className="metric-text">Restantes</span>
          </div>
        </div>
      </div>

      {/* 2. Chronological Timeline of Trips */}
      <div style={{ marginTop: '4px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#F4F8FC', marginBottom: '10px' }}>
          Viagens do Turno (06:00 às 14:00)
        </h3>

        <div className="driver-schedule-timeline">
          {scheduleTrips.map(trip => {
            const isCompleted = trip.status === 'completed'
            const isActive = trip.status === 'active'

            return (
              <div 
                key={trip.id} 
                className={`schedule-trip-card ${isActive ? 'trip-active' : ''} ${isCompleted ? 'trip-completed' : ''}`}
                onClick={() => setSelectedTripDetails(trip)}
              >
                {/* Time + Line Badge */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="trip-time-badge">{trip.time}</span>
                    <strong style={{ fontSize: '14px', color: '#F4F8FC' }}>{trip.line}</strong>
                  </div>

                  <span className={`trip-status-pill ${trip.status}`}>
                    {trip.statusLabel}
                  </span>
                </div>

                {/* Origin ➔ Destination */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#F4F8FC', fontWeight: 700 }}>
                  <span>{trip.origin}</span>
                  <ArrowRight size={13} color="#00D9FF" />
                  <span>{trip.destination}</span>
                </div>

                {/* Sub details */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', fontSize: '11px', color: '#A4BCD1' }}>
                  <span>{trip.time} — {trip.endTime} · Veículo {trip.vehicle}</span>
                  <span style={{ color: '#00D9FF', fontWeight: 600 }}>Ver detalhes ❯</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Trip Details Modal */}
      {selectedTripDetails && (
        <div className="driver-modal-backdrop" onClick={() => setSelectedTripDetails(null)}>
          <div className="driver-modal-card" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ color: '#F4F8FC', fontSize: '16px', fontWeight: 800 }}>
                Detalhes da Viagem #{selectedTripDetails.id}
              </h3>
              <span className={`trip-status-pill ${selectedTripDetails.status}`}>
                {selectedTripDetails.statusLabel}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px', marginBottom: '16px' }}>
              <div className="stat-item-row dark">
                <span>Linha:</span>
                <strong>{selectedTripDetails.line} (Norte–Centro)</strong>
              </div>
              <div className="stat-item-row dark">
                <span>Trajeto:</span>
                <strong>{selectedTripDetails.origin} ➔ {selectedTripDetails.destination}</strong>
              </div>
              <div className="stat-item-row dark">
                <span>Horário previsto:</span>
                <strong>{selectedTripDetails.time} às {selectedTripDetails.endTime}</strong>
              </div>
              <div className="stat-item-row dark">
                <span>Duração programada:</span>
                <strong>{selectedTripDetails.duration} ({selectedTripDetails.distance})</strong>
              </div>
              <div className="stat-item-row dark">
                <span>Veículo escalado:</span>
                <strong style={{ color: '#00D9FF' }}>{selectedTripDetails.vehicle}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                className="driver-action-btn btn-secondary-dark"
                onClick={() => setSelectedTripDetails(null)}
                style={{ flex: 1 }}
              >
                Fechar
              </button>
              <button 
                className="driver-action-btn btn-primary-blue"
                onClick={() => {
                  setSelectedTripDetails(null)
                  onNavigate('/motorista/navegacao')
                }}
                style={{ flex: 1 }}
              >
                Abrir Rota
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
