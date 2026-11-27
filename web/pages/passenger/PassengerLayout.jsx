import { useState } from 'react'
import PassengerHeader from '../../components/passenger/PassengerHeader'
import PassengerBottomNav from '../../components/passenger/PassengerBottomNav'

export default function PassengerLayout({ children, currentSubpage = 'home', onNavigate, onGoHome }) {
  const [darkMode, setDarkMode] = useState(false)

  // Map subpage to active tab id
  let activeTabId = 'home'
  if (currentSubpage === 'linhas' || currentSubpage === 'linha-detalhe') activeTabId = 'linhas'
  else if (currentSubpage === 'proximos' || currentSubpage === 'onibus-detalhe') activeTabId = 'proximos'
  else if (currentSubpage === 'alertas') activeTabId = 'alertas'
  else if (currentSubpage === 'favoritos') activeTabId = 'favoritos'

  const isMapPage = currentSubpage === 'mapa' || currentSubpage === 'navegacao'

  return (
    <div className={`passenger-viewport-container ${darkMode ? 'theme-dark' : 'theme-light'}`}>
      {/* Phone Screen Mockup Wrapper */}
      <div className="passenger-phone-frame">
        {/* Dynamic Island / Status Bar simulation for high fidelity */}
        <div className="mobile-status-notch">
          <span className="notch-time">09:57</span>
          <div className="dynamic-island-pill" />
          <div className="notch-icons">
            <span className="notch-signal">5G</span>
            <span className="notch-battery">92%</span>
          </div>
        </div>

        {/* Top Header */}
        <PassengerHeader 
          onBack={onGoHome} 
          darkMode={darkMode} 
          onToggleTheme={() => setDarkMode(!darkMode)} 
        />

        {/* Content Body */}
        <main className={`passenger-scrollable-content ${isMapPage ? 'map-full-height' : ''}`}>
          {children}
        </main>

        {/* Fixed Dock Bottom Navigation */}
        <PassengerBottomNav 
          activeTab={activeTabId} 
          onSelectTab={(route) => onNavigate(route)} 
        />
      </div>
    </div>
  )
}
