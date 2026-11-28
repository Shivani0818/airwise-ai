import { useMemo, useState } from 'react';
import { Briefcase, Building2, GraduationCap, Home, Sparkles, Users } from 'lucide-react';
import { useAirQuality } from '../context/AirQualityContext';
import { AqiBadge } from '../components/common/AqiBadge';
import { GeminiBadge } from '../components/common/GeminiBadge';
import { buildCommunityPlanRequest, GEMINI_STATUS, requestGemini } from '../services/geminiPlaceholderService';

const COMMUNITY_PROFILES = {
  school: {
    label: 'School',
    icon: GraduationCap,
    defaultMembers: 450,
    memberLabel: 'Students & Staff',
    actions: [
      {
        title: 'Strict No-Idling Pickup & Drop-off Zone',
        detail: 'Designate painted engine-off lanes 150m from classroom blocks to cut concentrated morning NO2 and soot.',
      },
      {
        title: 'AQI-Triggered Indoor Recess Protocol',
        detail: 'Automatically shift PE and recess into filtered halls whenever modeled US AQI exceeds 150.',
      },
      {
        title: 'Shared Neighborhood School Bus & Walking-Bus Clusters',
        detail: 'Consolidate solo parent car drop-offs into staggered neighborhood shuttles.',
      },
    ],
  },
  society: {
    label: 'Residential Society',
    icon: Home,
    defaultMembers: 320,
    memberLabel: 'Households',
    actions: [
      {
        title: 'Zero Leaf-Burning & Construction Dust Tarping Rule',
        detail: 'Compost winter garden litter instead of burning; enforce wet-sprinkling for any society repair work.',
      },
      {
        title: 'Shared Resident Carpool & Metro Feeder Auto Pool',
        detail: 'Organize morning office/metro feeder clusters via the society notice board or WhatsApp group.',
      },
      {
        title: 'Clean-Air Community Hall for Elderly & Infants',
        detail: 'Equip one shared clubhouse room with HEPA filtration during severe smog weeks.',
      },
    ],
  },
  office: {
    label: 'Office Campus',
    icon: Briefcase,
    defaultMembers: 250,
    memberLabel: 'Employees',
    actions: [
      {
        title: 'Smog-Trigger Remote / Hybrid Work Days',
        detail: 'Enable work-from-home days automatically when modeled US AQI crosses 200 to eliminate peak commute exposure.',
      },
      {
        title: 'Last-Mile Metro Shuttle & EV Carpool Priority Parking',
        detail: 'Subsidize metro feeder vans and reserve prime parking bays exclusively for 3+ rider carpools.',
      },
      {
        title: 'HVAC MERV-13 / HEPA Filtration Maintenance Schedule',
        detail: 'Increase fresh-air filter inspections monthly across winter smog season.',
      },
    ],
  },
};

export function CommunityModePage() {
  const { selectedCity, airQuality } = useAirQuality();
  const [profileType, setProfileType] = useState('school');
  const [memberCount, setMemberCount] = useState(450);
  const [sharedTransitPct, setSharedTransitPct] = useState(35);
  const [focusArea, setFocusArea] = useState('shared-commute');
  const [geminiPayload, setGeminiPayload] = useState(null);
  const [busy, setBusy] = useState(false);

  const modeledAqi = airQuality?.current?.usAqi ?? null;
  const activeProfile = COMMUNITY_PROFILES[profileType];

  const handleSelectProfile = (typeKey) => {
    setProfileType(typeKey);
    setMemberCount(COMMUNITY_PROFILES[typeKey].defaultMembers);
    setGeminiPayload(null);
  };

  // Transparent collective estimate:
  // Participating commuters = memberCount * (sharedTransitPct / 100)
  // Average 10 km round-trip shift from solo car (171 g/km) to shared transit (~48 g/km avg) -> 1.23 kg CO2 saved/day
  const collectiveEstimate = useMemo(() => {
    const participants = Math.round(memberCount * (sharedTransitPct / 100));
    const dailyCo2Kg = participants * 1.23;
    const monthlyCo2Kg = dailyCo2Kg * 22;
    return { participants, dailyCo2Kg, monthlyCo2Kg };
  }, [memberCount, sharedTransitPct]);

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <Building2 size={14} aria-hidden="true" />
            Module 06 · Collective Action
          </div>
          <h1 className="page-title">Community Mode</h1>
          <p className="page-subtitle">
            Coordinate shared transport, anti-idling rules, and clean-air protocols across schools,
            residential societies, and offices in {selectedCity.name}.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <AqiBadge aqi={modeledAqi} />
          <GeminiBadge />
        </div>
      </div>

      {/* Community Profile Switcher */}
      <div className="grid-3">
        {Object.entries(COMMUNITY_PROFILES).map(([key, item]) => {
          const Icon = item.icon;
          const active = profileType === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => handleSelectProfile(key)}
              className="card"
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                borderColor: active ? 'var(--forest)' : 'var(--border)',
                background: active ? 'var(--sage-muted)' : 'var(--surface)',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: active ? 'var(--forest)' : 'var(--sage)',
                  color: active ? '#fff' : 'var(--forest)',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={20} aria-hidden="true" />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--ink)' }}>{item.label}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                  Community action playbook
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid-sidebar-layout">
        <div className="card stack-md">
          <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={18} color="var(--forest)" aria-hidden="true" />
            {activeProfile.label} Parameters
          </h2>

          <div className="field-group">
            <label htmlFor="community-members" className="field-label">
              <span>{activeProfile.memberLabel}</span>
              <span className="metric-value">{memberCount}</span>
            </label>
            <input
              id="community-members"
              type="range"
              min={20}
              max={2000}
              step={10}
              className="range-input"
              value={memberCount}
              onChange={(e) => setMemberCount(Number(e.target.value))}
            />
          </div>

          <div className="field-group">
            <label htmlFor="community-transit" className="field-label">
              <span>Shared Transport Adoption Goal</span>
              <span className="metric-value">{sharedTransitPct}%</span>
            </label>
            <input
              id="community-transit"
              type="range"
              min={10}
              max={90}
              step={5}
              className="range-input"
              value={sharedTransitPct}
              onChange={(e) => setSharedTransitPct(Number(e.target.value))}
            />
          </div>

          <div className="field-group">
            <label htmlFor="community-focus" className="field-label">Primary Priority</label>
            <select
              id="community-focus"
              className="select"
              value={focusArea}
              onChange={(e) => setFocusArea(e.target.value)}
            >
              <option value="shared-commute">Shared Commute &amp; No-Idling Zones</option>
              <option value="clean-air-rooms">Clean-Air Rooms &amp; Filtration</option>
              <option value="zero-burning">Zero Waste Burning &amp; Dust Control</option>
            </select>
          </div>

          <div className="card card-forest" style={{ padding: 16 }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--sage)' }}>
              Collective Shared-Transit Potential
            </div>
            <div className="metric-value" style={{ fontSize: '1.7rem', marginTop: 4 }}>
              {collectiveEstimate.monthlyCo2Kg.toFixed(0)} kg CO₂/mo
            </div>
            <div style={{ fontSize: '0.79rem', color: 'rgba(247,248,243,0.88)', marginTop: 4 }}>
              ~{collectiveEstimate.participants} commuters shifting 10 km/day from solo cars to
              shared shuttles or metro.
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            disabled={busy}
            onClick={async () => {
              setBusy(true); setGeminiPayload(null);
              try { setGeminiPayload(await requestGemini(buildCommunityPlanRequest(profileType, {memberCount, sharedTransitPct, focusArea}, selectedCity, airQuality))); }
              catch (error) { setGeminiPayload(`Unable to generate plan: ${error.message}`); }
              finally { setBusy(false); }
            }}
          >
            <Sparkles size={16} aria-hidden="true" />
            <span>{busy ? "Generating…" : "Generate Gemini Community Plan"}</span>
          </button>
        </div>

        <div className="stack-md">
          <div className="card stack-md">
            <div className="card-header" style={{ marginBottom: 4 }}>
              <div>
                <h2 className="card-title">{activeProfile.label} Action Plan</h2>
                <p className="card-description">
                  Coordinated pollution-reduction and protection steps tailored to {selectedCity.name}.
                </p>
              </div>
              <span className="badge badge-sage">{activeProfile.label}</span>
            </div>

            {activeProfile.actions.map((action) => (
              <div
                key={action.title}
                style={{
                  padding: 15,
                  borderRadius: 12,
                  background: 'var(--surface-alt)',
                  border: '1px solid var(--border)',
                }}
              >
                <h3 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: 5 }}>
                  {action.title}
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>{action.detail}</p>
              </div>
            ))}
          </div>

          {geminiPayload && (
            <div className="card card-sage">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Gemini Community Recommendations</h3>
                  <p className="card-description">{GEMINI_STATUS.notice}</p>
                </div>
                
              </div>
              <pre
                style={{
                  margin: 0,
                  padding: 12,
                  borderRadius: 10,
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  overflowX: 'auto', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere',
                }}
              >
                {geminiPayload}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
