import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, MapPin, Sparkles } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { AiAssistantWidget } from '../assistant/AiAssistantWidget';
import { useAirQuality } from '../../context/AirQualityContext';
import { AqiBadge } from '../common/AqiBadge';

export function AppLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { selectedCity, airQuality, loading } = useAirQuality();

  return (
    <div className="app-shell">
      <Sidebar isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div className="topbar-context">
              <span className="challenge-pill">
                <Sparkles size={13} aria-hidden="true" />
                Google PromptWars · Challenge 06
              </span>
            </div>
          </div>

          <div className="topbar-context">
            <div className="topbar-city-pill">
              <MapPin size={14} color="var(--forest)" aria-hidden="true" />
              <span>{selectedCity.name}</span>
            </div>
            {loading ? (
              <span className="badge badge-sage">Loading AQI...</span>
            ) : (
              <AqiBadge aqi={airQuality?.current?.usAqi ?? null} compact />
            )}
          </div>
        </header>

        <main className="page-container">
          <Outlet />
        </main>
      </div>

      <AiAssistantWidget />
    </div>
  );
}
