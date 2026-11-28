import { useMemo, useState } from 'react';
import { CalendarClock, Clock, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { useAirQuality } from '../context/AirQualityContext';
import { AqiBadge } from '../components/common/AqiBadge';
import { CitySearchBar } from '../components/common/CitySearchBar';
import { GeminiBadge } from '../components/common/GeminiBadge';
import { buildFamilyPlanRequest, GEMINI_STATUS, requestGemini } from '../services/geminiPlaceholderService';

export function FamilyPlannerPage() {
  const { selectedCity, airQuality, selectCity } = useAirQuality();
  const [profile, setProfile] = useState({
    adults: 2,
    children: 1,
    elderly: 1,
    commuteKm: 14,
    transport: 'metro',
    morningActivity: 'school-commute',
    eveningActivity: 'indoor-play',
    budget: 'low',
  });
  const [aiPreview, setAiPreview] = useState(null);
  const [busy, setBusy] = useState(false);

  const modeledAqi = airQuality?.current?.usAqi ?? null;
  const hasVulnerable = profile.children > 0 || profile.elderly > 0;
  const isHighSmog = typeof modeledAqi === 'number' && modeledAqi >= 151;
  const isSevereSmog = typeof modeledAqi === 'number' && modeledAqi >= 201;

  const timeline = useMemo(() => {
    const morningNote = isHighSmog
      ? 'Morning winter inversion traps high PM2.5. Keep doors sealed; skip outdoor morning walks and substitute 15 minutes of indoor stretching.'
      : 'Air dispersion is manageable. Complete short outdoor chores before traffic peaks and run kitchen exhaust while making breakfast.';

    let commuteAdvice = '';
    if (profile.transport === 'car') {
      commuteAdvice =
        'Switch cabin HVAC to Recirculate mode on congested roads and consider carpooling or shifting to Metro to cut per-person emissions.';
    } else if (profile.transport === 'metro') {
      commuteAdvice =
        'Optimal low-emission, lower-exposure choice. Wear a fitted N95/FFP2 mask on open walking links to the station.';
    } else if (profile.transport === 'bus') {
      commuteAdvice =
        'Low-emission shared ride; wear an N95 mask at roadside bus stops where diesel exhaust spikes.';
    } else if (profile.transport === 'cycling' || profile.transport === 'walking') {
      commuteAdvice = isHighSmog
        ? `Caution: Modeled AQI is ${Math.round(modeledAqi)}. Avoid strenuous ${profile.transport} today because heavy breathing increases PM2.5 lung dose — switch to Metro or bus.`
        : `Active zero-emission ${profile.transport} for ${profile.commuteKm} km saves tailpipe CO2; pick tree-lined side streets away from arterial traffic.`;
    } else {
      commuteAdvice = 'Remote / hybrid day eliminates commute emissions and traffic-corridor exposure entirely.';
    }

    const middayNote =
      profile.budget === 'moderate'
        ? 'Run bedroom HEPA purifier on medium speed; ventilate for 15 minutes only if afternoon modeled AQI dips below 100.'
        : 'Wet-mop hard surfaces instead of dry sweeping so settled dust is not resuspended; keep one clean room sealed for sensitive members.';

    const eveningNote = isSevereSmog
      ? `Severe evening smog alert: Keep ${profile.eveningActivity.replace('-', ' ')} strictly indoors. Avoid incense, candles, or heavy pan-frying without exhaust.`
      : `For evening (${profile.eveningActivity.replace('-', ' ')}), monitor hourly forecast; keep vulnerable members indoors if AQI climbs above 150 after sunset.`;

    const nightNote = hasVulnerable
      ? `Night protection for ${profile.children} child(ren) and ${profile.elderly} elderly member(s): Seal bedroom window gaps with damp towels or weatherstripping and hydrate well.`
      : 'Keep bedroom doors shut, avoid overnight mosquito coils, and set morning alarm check against the 24-hour forecast.';

    return [
      {
        slot: '06:30 – 08:30 · Morning',
        title: `Morning Prep (${profile.morningActivity.replace('-', ' ')})`,
        detail: morningNote,
        tag: isHighSmog ? 'Smog Shield Active' : 'Baseline Hygiene',
      },
      {
        slot: '08:30 – 10:00 · Commute',
        title: `${profile.commuteKm} km Daily Commute (${profile.transport.toUpperCase()})`,
        detail: commuteAdvice,
        tag: isHighSmog && (profile.transport === 'cycling' || profile.transport === 'walking') ? 'Exposure Warning' : 'Low-Emission Focus',
      },
      {
        slot: '12:00 – 15:30 · Midday',
        title: 'Indoor Air & Dispersion Check',
        detail: middayNote,
        tag: 'Indoor Quality',
      },
      {
        slot: '17:30 – 20:00 · Evening',
        title: `Evening Routine (${profile.eveningActivity.replace('-', ' ')})`,
        detail: eveningNote,
        tag: isSevereSmog ? 'Stay Indoors' : 'Evening Check',
      },
      {
        slot: '21:30 – 06:30 · Night',
        title: 'Clean-Air Sleep Recovery',
        detail: nightNote,
        tag: hasVulnerable ? 'Vulnerable Priority' : 'Recovery',
      },
    ];
  }, [profile, isHighSmog, isSevereSmog, modeledAqi, hasVulnerable]);

  const handleGenerateAiPlan = async () => {
    const payload = buildFamilyPlanRequest(profile, selectedCity, airQuality);
    if (busy) return;
    setBusy(true); setAiPreview(null);
    try { setAiPreview(await requestGemini(payload)); } catch (error) { setAiPreview(`Unable to generate plan: ${error.message}`); } finally { setBusy(false); }
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <CalendarClock size={14} aria-hidden="true" />
            Module 02 · Household Schedule
          </div>
          <h1 className="page-title">Family Routine Planner</h1>
          <p className="page-subtitle">
            Tailor daily schedules, commutes, and protective windows to your household members,
            budget, and {selectedCity.name}&apos;s modeled air quality.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <AqiBadge aqi={modeledAqi} />
          <GeminiBadge />
        </div>
      </div>

      <div className="card">
        <CitySearchBar selectedCity={selectedCity} onSelectCity={selectCity} />
      </div>

      <div className="grid-sidebar-layout">
        <form
          className="card stack-md"
          onSubmit={(e) => {
            e.preventDefault();
            handleGenerateAiPlan();
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={18} color="var(--forest)" aria-hidden="true" />
            <h2 className="card-title">Household Profile</h2>
          </div>

          <div className="grid-3">
            <div className="field-group">
              <label htmlFor="adults-input" className="field-label">Adults</label>
              <input
                id="adults-input"
                type="number"
                min={0}
                max={12}
                className="input"
                value={profile.adults}
                onChange={(e) => setProfile({ ...profile, adults: Math.max(0, Number(e.target.value)) })}
              />
            </div>
            <div className="field-group">
              <label htmlFor="children-input" className="field-label">Children</label>
              <input
                id="children-input"
                type="number"
                min={0}
                max={12}
                className="input"
                value={profile.children}
                onChange={(e) => setProfile({ ...profile, children: Math.max(0, Number(e.target.value)) })}
              />
            </div>
            <div className="field-group">
              <label htmlFor="elderly-input" className="field-label">Elderly</label>
              <input
                id="elderly-input"
                type="number"
                min={0}
                max={12}
                className="input"
                value={profile.elderly}
                onChange={(e) => setProfile({ ...profile, elderly: Math.max(0, Number(e.target.value)) })}
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="commute-range" className="field-label">
              <span>Daily Commute Distance</span>
              <span className="metric-value">{profile.commuteKm} km</span>
            </label>
            <input
              id="commute-range"
              type="range"
              min={1}
              max={60}
              className="range-input"
              value={profile.commuteKm}
              onChange={(e) => setProfile({ ...profile, commuteKm: Number(e.target.value) })}
            />
          </div>

          <div className="field-group">
            <label htmlFor="transport-select" className="field-label">Transport Preference</label>
            <select
              id="transport-select"
              className="select"
              value={profile.transport}
              onChange={(e) => setProfile({ ...profile, transport: e.target.value })}
            >
              <option value="metro">Metro / Rail</option>
              <option value="bus">Public Bus</option>
              <option value="car">Private Car / Cab</option>
              <option value="cycling">Cycling</option>
              <option value="walking">Walking</option>
              <option value="hybrid">Work / Study from Home</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="morning-select" className="field-label">Morning Activity</label>
            <select
              id="morning-select"
              className="select"
              value={profile.morningActivity}
              onChange={(e) => setProfile({ ...profile, morningActivity: e.target.value })}
            >
              <option value="school-commute">School Drop-off &amp; Office Prep</option>
              <option value="morning-walk">Morning Walk / Jog</option>
              <option value="home-yoga">Indoor Stretching / Yoga</option>
              <option value="errands">Market &amp; Errands</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="evening-select" className="field-label">Evening Activity</label>
            <select
              id="evening-select"
              className="select"
              value={profile.eveningActivity}
              onChange={(e) => setProfile({ ...profile, eveningActivity: e.target.value })}
            >
              <option value="indoor-play">Indoor Kids Play &amp; Family Dinner</option>
              <option value="outdoor-park">Park Play / Outdoor Sports</option>
              <option value="grocery-trip">Evening Commute &amp; Groceries</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="budget-select" className="field-label">Household Budget</label>
            <select
              id="budget-select"
              className="select"
              value={profile.budget}
              onChange={(e) => setProfile({ ...profile, budget: e.target.value })}
            >
              <option value="zero">Zero-Cost Actions Only</option>
              <option value="low">Low Budget (Masks, Weatherstripping)</option>
              <option value="moderate">Moderate (HEPA Purifier &amp; Upgrades)</option>
            </select>
          </div>

          <button type="submit" disabled={busy} className="btn btn-primary" style={{ width: '100%' }}>
            <Sparkles size={16} aria-hidden="true" />
            <span>{busy ? "Generating…" : "Generate AI Plan"}</span>
          </button>
        </form>

        <div className="stack-md">
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Personalized Daily Routine Timeline</h2>
                <p className="card-description">
                  Rule-based schedule updating live for {profile.adults} adult(s), {profile.children}{' '}
                  child(ren), {profile.elderly} elderly in {selectedCity.name}.
                </p>
              </div>
              <span className="badge badge-sage">Live Rule Engine</span>
            </div>

            <div className="timeline">
              {timeline.map((step) => (
                <div key={step.slot} className="timeline-item">
                  <span className="timeline-dot" aria-hidden="true" />
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                      flexWrap: 'wrap',
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: 'var(--forest)',
                      }}
                    >
                      <Clock size={13} aria-hidden="true" />
                      {step.slot}
                    </span>
                    <span className="badge badge-sage">{step.tag}</span>
                  </div>
                  <h3 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: 4 }}>{step.title}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>{step.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {aiPreview && (
            <div className="card card-sage" role="region" aria-label="Gemini generated plan">
              <div className="card-header">
                <div>
                  <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <ShieldCheck size={18} color="var(--forest)" aria-hidden="true" />
                    Personalized Gemini Plan
                  </h3>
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
                {aiPreview}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
