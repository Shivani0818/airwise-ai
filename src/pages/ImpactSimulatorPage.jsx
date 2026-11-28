import { useMemo, useState } from 'react';
import { Calculator, Info, ShieldAlert, SlidersHorizontal, Trees } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAirQuality } from '../context/AirQualityContext';
import {
  calculateCommuteImpact,
  EMISSION_ASSUMPTIONS,
  TRANSPORT_MODES,
} from '../utils/calculations';

export function ImpactSimulatorPage() {
  const { selectedCity, airQuality } = useAirQuality();
  const [dailyDistanceKm, setDailyDistanceKm] = useState(16);
  const [fromModeId, setFromModeId] = useState('car');
  const [toModeId, setToModeId] = useState('metro');
  const [travelDaysPerWeek, setTravelDaysPerWeek] = useState(5);

  const modeledAqi = airQuality?.current?.usAqi ?? null;

  const impact = useMemo(
    () =>
      calculateCommuteImpact({
        dailyDistanceKm,
        fromModeId,
        toModeId,
        travelDaysPerWeek,
        ambientAqi: modeledAqi,
      }),
    [dailyDistanceKm, fromModeId, toModeId, travelDaysPerWeek, modeledAqi]
  );

  const chartData = [
    {
      label: 'Current Mode',
      annualKg: Number((impact.baselineDailyKg * travelDaysPerWeek * 52).toFixed(1)),
    },
    {
      label: 'Swapped Mode',
      annualKg: Number((impact.swappedDailyKg * travelDaysPerWeek * 52).toFixed(1)),
    },
  ];

  const isSavingsPositive = impact.dailySavedKg >= 0;

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <SlidersHorizontal size={14} aria-hidden="true" />
            Module 05 · Quantified Choice Impact
          </div>
          <h1 className="page-title">Impact Simulator</h1>
          <p className="page-subtitle">
            Model daily, monthly, and annual CO₂ savings separately from personal air pollution
            exposure so families see the full picture.
          </p>
        </div>
      </div>

      <div className="grid-sidebar-layout">
        <div className="card stack-md">
          <h2 className="card-title">Simulation Inputs</h2>

          <div className="field-group">
            <label htmlFor="sim-distance" className="field-label">
              <span>Round-Trip Commute Distance</span>
              <span className="metric-value">{dailyDistanceKm} km/day</span>
            </label>
            <input
              id="sim-distance"
              type="range"
              min={2}
              max={80}
              className="range-input"
              value={dailyDistanceKm}
              onChange={(e) => setDailyDistanceKm(Number(e.target.value))}
            />
          </div>

          <div className="field-group">
            <label htmlFor="sim-from" className="field-label">Current Transport Mode</label>
            <select
              id="sim-from"
              className="select"
              value={fromModeId}
              onChange={(e) => setFromModeId(e.target.value)}
            >
              {TRANSPORT_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.co2GramsPerKm} g/km)
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="sim-to" className="field-label">Alternative Transport Mode</label>
            <select
              id="sim-to"
              className="select"
              value={toModeId}
              onChange={(e) => setToModeId(e.target.value)}
            >
              {TRANSPORT_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.co2GramsPerKm} g/km)
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="sim-days" className="field-label">
              <span>Travel Days per Week</span>
              <span className="metric-value">{travelDaysPerWeek} days/wk</span>
            </label>
            <input
              id="sim-days"
              type="range"
              min={1}
              max={7}
              className="range-input"
              value={travelDaysPerWeek}
              onChange={(e) => setTravelDaysPerWeek(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="stack-md">
          {/* Emissions Reduction vs Exposure Reduction clearly separated */}
          <div className="grid-3">
            <div className="card card-forest">
              <div style={{ fontSize: '0.8rem', color: 'var(--sage)' }}>Daily CO₂ Savings</div>
              <div className="metric-value" style={{ fontSize: '2rem', marginTop: 6 }}>
                {isSavingsPositive ? '' : '+'}
                {Math.abs(impact.dailySavedKg).toFixed(2)} kg
              </div>
              <div style={{ fontSize: '0.78rem', color: 'rgba(247,248,243,0.85)', marginTop: 4 }}>
                {isSavingsPositive ? 'Tailpipe CO₂ avoided/day' : 'Higher emissions than current mode'}
              </div>
            </div>

            <div className="card">
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
                Monthly CO₂ Savings
              </div>
              <div className="metric-value" style={{ fontSize: '2rem', marginTop: 6, color: 'var(--forest)' }}>
                {impact.monthlySavedKg.toFixed(1)} kg
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 4 }}>
                Based on {travelDaysPerWeek} days/wk × 4.33 weeks
              </div>
            </div>

            <div className="card">
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
                Annual CO₂ Savings
              </div>
              <div className="metric-value" style={{ fontSize: '2rem', marginTop: 6, color: 'var(--forest)' }}>
                {impact.annualSavedKg.toFixed(0)} kg
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                <Trees size={14} aria-hidden="true" />~
                {Math.max(0, impact.treesEquivalent).toFixed(1)} mature trees/year equivalent
              </div>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <h3 className="card-title" style={{ marginBottom: 8 }}>
                1. Emissions Reduction (Climate &amp; Local Exhaust)
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginBottom: 12 }}>
                Switching from <strong>{impact.fromMode.name}</strong> ({impact.fromMode.co2GramsPerKm} g/km)
                to <strong>{impact.toMode.name}</strong> ({impact.toMode.co2GramsPerKm} g/km) changes
                annual commute emissions by{' '}
                <strong className="metric-value">{impact.annualSavedKg.toFixed(0)} kg CO₂/yr</strong>.
              </p>
              <div style={{ width: '100%', height: 210 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 20, left: 6, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E8E0" />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#43574C' }} />
                    <YAxis width={66} tick={{ fontSize: 12, fill: '#43574C' }} unit=" kg" />
                    <Tooltip />
                    <Bar
                      dataKey="annualKg"
                      name="Annual CO2 (kg)"
                      fill="#174D38"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={64}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <ShieldAlert size={18} color="var(--forest)" aria-hidden="true" />
                2. Personal Exposure Reduction (Lungs &amp; PM2.5)
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginBottom: 10 }}>
                CO₂ reduction does <strong>not</strong> automatically equal lower inhaled pollution.
                Based on cabin shielding and breathing-rate exertion in {selectedCity.name}:
              </p>
              <div
                className={`notice-banner ${
                  impact.isHighPollutionCaution
                    ? 'danger'
                    : impact.exposureChangePct <= 0
                      ? 'info'
                      : 'warning'
                }`}
              >
                <div>
                  <strong>
                    Estimated Relative Exposure Shift:{' '}
                    <span className="metric-value">
                      {impact.exposureChangePct > 0 ? '+' : ''}
                      {impact.exposureChangePct.toFixed(0)}%
                    </span>
                  </strong>
                  <div style={{ marginTop: 4 }}>
                    {impact.isHighPollutionCaution
                      ? 'High smog caution: active outdoor exertion multiplies inhaled PM2.5 even though tailpipe CO2 drops to zero. Prefer Metro on high-AQI days.'
                      : impact.toMode.exposureNote}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card card-sage">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Calculator size={18} color="var(--forest)" aria-hidden="true" />
              Transparent Formulas &amp; Assumptions
            </h3>
            <div
              style={{
                padding: '10px 12px',
                background: 'var(--surface)',
                borderRadius: 10,
                border: '1px solid var(--border)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
                marginBottom: 10,
              }}
            >
              Daily CO₂ Saved (kg) = Distance (km) × (Factor_current − Factor_swapped) / 1000
              <br />
              Monthly = Daily × Days/wk × 4.33 | Annual = Daily × Days/wk × 52
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              {EMISSION_ASSUMPTIONS.map((item) => (
                <li key={item} style={{ marginBottom: 4 }}>
                  {item}
                </li>
              ))}
            </ul>
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
              <Info size={14} aria-hidden="true" />
              <span>Estimates are transparent planning approximations, not tailpipe telemetry.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
