import { Bus, MapPin, Landmark, Star, Navigation } from 'lucide-react'

export default function QuickChips({ activeFilter = 'linhas', onSelectChip }) {
  const chips = [
    { id: 'linhas', label: 'Linhas', icon: Bus },
    { id: 'mapa', label: 'Mapa', icon: Navigation },
    { id: 'proximos', label: 'Próximos', icon: MapPin },
    { id: 'favoritos', label: 'Favoritos', icon: Star },
  ]

  return (
    <div className="quick-chips-scroller" role="tablist" aria-label="Filtros rápidos">
      {chips.map(chip => {
        const Icon = chip.icon
        const isActive = activeFilter === chip.id
        return (
          <button
            key={chip.id}
            role="tab"
            aria-selected={isActive}
            className={`quick-chip-btn ${isActive ? 'active' : ''}`}
            onClick={() => onSelectChip?.(chip.id)}
          >
            <Icon size={15} className="chip-icon" />
            <span>{chip.label}</span>
          </button>
        )
      })}
    </div>
  )
}
