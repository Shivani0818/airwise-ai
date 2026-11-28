import { useMemo, useState } from 'react';
import { CheckCircle2, Home, Shield, Wrench, Zap } from 'lucide-react';
import { useAirQuality } from '../context/AirQualityContext';
import { AqiBadge } from '../components/common/AqiBadge';

export function IndoorAdvisorPage() {
  const { selectedCity, airQuality } = useAirQuality();
  const [roomSize, setRoomSize] = useState('medium');
  const [ventilation, setVentilation] = useState('morning-open');
  const [cooking, setCooking] = useState('gas-no-hood');
  const [purifier, setPurifier] = useState('none');
  const [budget, setBudget] = useState('low');

  const modeledAqi = airQuality?.current?.usAqi ?? null;
  const isOutdoorPolluted = typeof modeledAqi === 'number' && modeledAqi >= 120;

  const groupedRecommendations = useMemo(() => {
    const freeActions = [
      {
        title: isOutdoorPolluted
          ? 'Keep road-facing windows sealed during smog peaks'
          : 'Schedule 20-minute cross-ventilation during cleanest hour',
        benefit: isOutdoorPolluted
          ? `With ${selectedCity.name}'s modeled AQI around ${Math.round(modeledAqi)}, opening windows lets outdoor PM2.5 infiltrate indoors rapidly.`
          : 'Flushes indoor CO2, cooking moisture, and volatile organic compounds without spiking indoor particulates.',
      },
      {
        title: 'Switch from dry sweeping to wet mopping',
        benefit:
          'Dry brooms kick settled PM2.5 and coarse dust back into breathing height; damp cloths capture particles permanently.',
      },
      {
        title:
          cooking === 'gas-no-hood'
            ? 'Cover pots, lower flame, and crack nearest kitchen window briefly only while frying'
            : 'Run kitchen chimney/exhaust for 10 minutes after cooking ends',
        benefit:
          'Gas burners and high-heat oil frying generate sharp indoor PM2.5 and NO2 spikes that linger in living areas.',
      },
      {
        title: 'Stop indoor incense, candles, and mosquito coils',
        benefit:
          'A single stick of incense or coil inside a closed room can raise PM2.5 higher than heavy outdoor urban smog.',
      },
    ];

    if (ventilation === 'morning-open' && isOutdoorPolluted) {
      freeActions.unshift({
        title: 'Shift window opening away from early morning inversion',
        benefit:
          'Winter mornings typically hold dense ground-level smog; waiting until midday dispersion reduces indoor particle buildup.',
      });
    }

    const lowCostActions = [
      {
        title: 'Seal door and window gaps with foam weatherstripping (~₹250–₹600)',
        benefit:
          'Cuts unmonitored smog drafts by up to 30–40% in older window frames, keeping a clean bedroom genuinely protected.',
      },
      {
        title: 'Place shoe mats and washable entry curtains at the main door',
        benefit:
          'Traps outdoor heavy-metal road dust and soot at the threshold before it spreads onto carpets and bedding.',
      },
      {
        title:
          purifier === 'none'
            ? 'Build a DIY Corsi-Rosenthal / box-fan MERV-13 filter (~₹2,000–₹3,500)'
            : 'Clean pre-filter mesh every 14 days with a damp cloth',
        benefit:
          purifier === 'none'
            ? 'Moves high volumes of room air through pleated filtration at a fraction of commercial purifier pricing.'
            : 'Prevents clogged dust blankets from choking airflow and extends expensive HEPA filter life.',
      },
    ];

    const cadrTarget =
      roomSize === 'small'
        ? '180–240 m³/h CADR'
        : roomSize === 'medium'
          ? '300–400 m³/h CADR'
          : '480+ m³/h CADR';

    const investments = [
      {
        title:
          purifier === 'none'
            ? `True H13 HEPA Air Purifier sized for ${roomSize} room (${cadrTarget})`
            : 'Add a second True HEPA unit for children/elderly sleeping quarters',
        benefit:
          'Captures 99.97% of 0.3-micron fine particles, creating a dedicated low-PM2.5 sleep zone for 8+ hours daily.',
      },
      {
        title:
          cooking === 'gas-no-hood'
            ? 'Install a ducted kitchen chimney or exhaust fan + consider induction burner'
            : 'Upgrade induction/electric cooking for daily boiling and sautéing',
        benefit:
          'Eliminates indoor NO2 combustion byproducts and cuts indoor particulate surges during winter when windows stay shut.',
      },
      {
        title: 'Portable PM2.5 indoor air quality monitor',
        benefit:
          'Shows real indoor particle levels so your family knows exactly when sealing or filtration is actually working.',
      },
    ];

    return { freeActions, lowCostActions, investments };
  }, [roomSize, ventilation, cooking, purifier, isOutdoorPolluted, modeledAqi, selectedCity.name]);

  const budgetNote =
    budget === 'free'
      ? 'Focused on Free Actions first — zero spend required to cut indoor spikes immediately.'
      : budget === 'low'
        ? 'Highlighting Free + Low-Cost weatherstripping and filter strategies tailored to your budget.'
        : 'Showing full spectrum from immediate free habits to targeted HEPA & kitchen investments.';

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <Home size={14} aria-hidden="true" />
            Module 03 · Healthy Indoors
          </div>
          <h1 className="page-title">Indoor Air Advisor</h1>
          <p className="page-subtitle">
            Actionable indoor air hacks grouped by cost — from zero-rupee habits to high-impact
            filtration — calibrated to {selectedCity.name}&apos;s outdoor conditions.
          </p>
        </div>
        <AqiBadge aqi={modeledAqi} />
      </div>

      <div className="card">
        <div className="grid-4">
          <div className="field-group">
            <label htmlFor="room-size" className="field-label">Room Size</label>
            <select
              id="room-size"
              className="select"
              value={roomSize}
              onChange={(e) => setRoomSize(e.target.value)}
            >
              <option value="small">Small (&lt; 150 sq ft)</option>
              <option value="medium">Medium (150–300 sq ft)</option>
              <option value="large">Large (&gt; 300 sq ft)</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="ventilation-habit" className="field-label">Ventilation Habit</label>
            <select
              id="ventilation-habit"
              className="select"
              value={ventilation}
              onChange={(e) => setVentilation(e.target.value)}
            >
              <option value="morning-open">Open windows in morning</option>
              <option value="all-day-open">Windows open all day</option>
              <option value="sealed">Mostly sealed windows</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="cooking-habit" className="field-label">Cooking Setup</label>
            <select
              id="cooking-habit"
              className="select"
              value={cooking}
              onChange={(e) => setCooking(e.target.value)}
            >
              <option value="gas-no-hood">Gas stove (no exhaust)</option>
              <option value="gas-exhaust">Gas stove + exhaust/chimney</option>
              <option value="electric">Induction / Electric</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="purifier-status" className="field-label">HEPA Purifier</label>
            <select
              id="purifier-status"
              className="select"
              value={purifier}
              onChange={(e) => setPurifier(e.target.value)}
            >
              <option value="none">None available</option>
              <option value="one">1 HEPA unit (bedroom)</option>
              <option value="multiple">Multiple HEPA units</option>
            </select>
          </div>
        </div>

        <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div className="chip-row" role="group" aria-label="Household budget tier">
            <span style={{ fontSize: '0.84rem', fontWeight: 600, alignSelf: 'center' }}>Budget Focus:</span>
            {[
              { id: 'free', label: 'Free Only' },
              { id: 'low', label: 'Low-Cost' },
              { id: 'flexible', label: 'Flexible / Investments' },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                className={`chip-btn ${budget === b.id ? 'active' : ''}`}
                onClick={() => setBudget(b.id)}
              >
                {b.label}
              </button>
            ))}
          </div>
          <span style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>{budgetNote}</span>
        </div>
      </div>

      <div className="grid-3">
        <section className="card stack-md" aria-labelledby="free-actions-heading">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 id="free-actions-heading" className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={18} color="var(--forest)" aria-hidden="true" />
              Free Actions
            </h2>
            <span className="badge badge-sage">$0 / ₹0</span>
          </div>
          {groupedRecommendations.freeActions.map((rec) => (
            <div
              key={rec.title}
              style={{
                padding: 13,
                borderRadius: 12,
                background: 'var(--surface-alt)',
                border: '1px solid var(--border)',
              }}
            >
              <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: 5 }}>{rec.title}</h3>
              <p style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>
                <strong>Benefit:</strong> {rec.benefit}
              </p>
            </div>
          ))}
        </section>

        <section
          className="card stack-md"
          style={{ opacity: budget === 'free' ? 0.72 : 1 }}
          aria-labelledby="lowcost-actions-heading"
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 id="lowcost-actions-heading" className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Wrench size={18} color="var(--forest)" aria-hidden="true" />
              Low-Cost Actions
            </h2>
            <span className="badge badge-sage">Under ~₹3,500</span>
          </div>
          {groupedRecommendations.lowCostActions.map((rec) => (
            <div
              key={rec.title}
              style={{
                padding: 13,
                borderRadius: 12,
                background: 'var(--surface-alt)',
                border: '1px solid var(--border)',
              }}
            >
              <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: 5 }}>{rec.title}</h3>
              <p style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>
                <strong>Benefit:</strong> {rec.benefit}
              </p>
            </div>
          ))}
        </section>

        <section
          className="card stack-md"
          style={{ opacity: budget !== 'flexible' ? 0.78 : 1 }}
          aria-labelledby="investment-actions-heading"
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 id="investment-actions-heading" className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Zap size={18} color="var(--forest)" aria-hidden="true" />
              Investments
            </h2>
            <span className="badge badge-sage">Long-Term</span>
          </div>
          {groupedRecommendations.investments.map((rec) => (
            <div
              key={rec.title}
              style={{
                padding: 13,
                borderRadius: 12,
                background: 'var(--surface-alt)',
                border: '1px solid var(--border)',
              }}
            >
              <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: 5 }}>{rec.title}</h3>
              <p style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>
                <strong>Benefit:</strong> {rec.benefit}
              </p>
            </div>
          ))}
        </section>
      </div>

      <div className="notice-banner info">
        <Shield size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Practical Tip:</strong> Focus first on creating one sealed clean-air bedroom rather
          than trying to purify an entire leaky apartment at once.
        </div>
      </div>
    </div>
  );
}
