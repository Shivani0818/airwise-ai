import { NavLink } from 'react-router-dom';
import {
  Activity,
  Building2,
  CalendarClock,
  Home,
  Leaf,
  Repeat,
  SlidersHorizontal,
  Wind,
  X,
} from 'lucide-react';
import { useAirQuality } from '../../context/AirQualityContext';
import { getAqiMeta } from '../../utils/aqiUtils';

const NAV_ITEMS = [
  { to: '/', label: 'Air Quality Dashboard', icon: Activity },
  { to: '/family-planner', label: 'Family Routine Planner', icon: CalendarClock },
  { to: '/indoor-advisor', label: 'Indoor Air Advisor', icon: Home },
  { to: '/sustainable-swaps', label: 'Sustainable Swaps', icon: Repeat },
  { to: '/impact-simulator', label: 'Impact Simulator', icon: SlidersHorizontal },
  { to: '/community-mode', label: 'Community Mode', icon: Building2 },
];

export function Sidebar({ isOpen, onClose }) {
  const { selectedCity, airQuality, loading } = useAirQuality();
  const aqi = airQuality?.current?.usAqi ?? null;
  const meta = getAqiMeta(aqi);

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary Navigation">
        <div className="sidebar-brand">
          <div className="brand-mark" aria-hidden="true">
            <Wind size={22} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="brand-title">AirWise AI</div>
            <div className="brand-tagline">Breathe Smarter. Live Greener.</div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Close navigation menu"
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.12)',
              borderColor: 'rgba(255,255,255,0.2)',
              color: '#fff',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-section-label">Modules</div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={onClose}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-status-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <Leaf size={14} aria-hidden="true" />
              <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Active Context
              </span>
            </div>
            <strong>
              {selectedCity.name}
              {selectedCity.country ? `, ${selectedCity.country}` : ''}
            </strong>
            <div style={{ fontSize: '0.8rem', opacity: 0.92 }}>
              {loading
                ? 'Loading modeled AQI...'
                : typeof aqi === 'number'
                  ? `Modeled US AQI: ${Math.round(aqi)} (${meta.shortLabel})`
                  : 'Modeled AQI unavailable'}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
