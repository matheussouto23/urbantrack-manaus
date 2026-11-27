import { useState } from 'react'
import ManausHeroStrip from '../../components/passenger/ManausHeroStrip'
import SearchBar from '../../components/passenger/SearchBar'
import QuickChips from '../../components/passenger/QuickChips'
import FeaturedLineCard from '../../components/passenger/FeaturedLineCard'
import PassengerMap from '../../components/passenger/PassengerMap'
import NearbyBusCards from '../../components/passenger/NearbyBusCards'
import { linesCatalog } from '../../data/transitData'

export default function PassengerHome({ positions = [], alerts = [], now, onNavigate }) {
  const [activeChip, setActiveChip] = useState('linhas')
  const [isFav, setIsFav] = useState(false)

  const featuredLine = {
    id: 'UT-01',
    number: 'Linha UT-01',
    route: 'Cidade Nova → Centro',
    etaMin: 6,
    activeBuses: 3,
    status: 'Operando normalmente',
  }

  function handleChipSelect(chipId) {
    setActiveChip(chipId)
    if (chipId === 'linhas') {
      onNavigate('/usuario/linhas')
    } else if (chipId === 'mapa') {
      onNavigate('/usuario/mapa')
    } else if (chipId === 'proximos') {
      onNavigate('/usuario/proximos')
    } else if (chipId === 'favoritos') {
      onNavigate('/usuario/favoritos')
    }
  }

  return (
    <div className="passenger-home-view">
      {/* 1. Faixa Visual de Identidade de Manaus (Teatro + Ponte Rio Negro) */}
      <ManausHeroStrip />

      {/* 2. Campo de Busca com Autocomplete */}
      <div className="home-search-section">
        <SearchBar
          onSelectLine={lineId => onNavigate(`/usuario/linhas/${lineId}`)}
          onSelectStop={stop => onNavigate('/usuario/linhas/UT-01')}
        />
      </div>

      {/* 3. Chips / Filtros Rápidos */}
      <div className="home-chips-section">
        <QuickChips
          activeFilter={activeChip}
          onSelectChip={handleChipSelect}
        />
      </div>

      {/* 4. Card Principal da Linha em Destaque */}
      <div className="home-featured-section">
        <FeaturedLineCard
          line={featuredLine}
          isFavorite={isFav}
          onToggleFavorite={nextFav => setIsFav(nextFav)}
          onOpenDetails={() => onNavigate('/usuario/linhas/UT-01')}
        />
      </div>

      {/* 5. Mapa Cartográfico com Linha e Ônibus */}
      <div className="home-map-section">
        <PassengerMap
          positions={positions}
          onSelectBus={busId => onNavigate(`/usuario/onibus/${busId}`)}
          onSelectStop={stop => onNavigate('/usuario/linhas/UT-01')}
          onExpandMap={() => onNavigate('/usuario/mapa')}
        />
      </div>

      {/* 6. Seção Próximos Ônibus na Sua Região */}
      <div className="home-nearby-section">
        <NearbyBusCards
          positions={positions}
          onSelectBus={busId => onNavigate(`/usuario/onibus/${busId}`)}
          onSeeAll={() => onNavigate('/usuario/proximos')}
        />
      </div>
    </div>
  )
}
