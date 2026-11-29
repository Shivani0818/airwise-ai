import { useEffect, useRef, useState } from 'react';
import { Loader2, MapPin, Search, X } from 'lucide-react';
import { QUICK_CITIES, searchCities } from '../../services/airQualityService';

export function CitySearchBar({ selectedCity, onSelectCity }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError(null);
      try {
        const cities = await searchCities(trimmed, controller.signal); if (controller.signal.aborted) return;
        setResults(cities);
        setOpen(true);
      } catch (err) {
        if (controller.signal.aborted || err.name === 'AbortError') return;
        setSearchError(err.message || 'City search failed.');
        setResults([]);
        setOpen(true);
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 320);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleChoose = (city) => {
    onSelectCity(city);
    setQuery(''); setSearchError(null); setSearching(false);
    setResults([]);
    setOpen(false);
  };

  return (
    <div className="stack-md">
      <div className="search-wrapper" ref={containerRef}>
        <label htmlFor="city-search-input" className="field-label" style={{ marginBottom: 6 }}>
          <span>Search City (Open-Meteo Geocoding)</span>
          <span className="field-hint">
            Active: {selectedCity.name}
            {selectedCity.country ? `, ${selectedCity.country}` : ''}
          </span>
        </label>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search
            size={17}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 12,
              color: 'var(--ink-muted)',
              pointerEvents: 'none',
            }}
          />
          <input
            id="city-search-input"
            type="text"
            className="input"
            style={{ paddingLeft: 38, paddingRight: 38 }}
            placeholder="Search any city (e.g., Delhi, Noida, Patna, Beijing, London)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value); setResults([]); setSearchError(null); setSearching(e.target.value.trim().length >= 2); setOpen(false);
              if (e.target.value.trim().length >= 2) setOpen(true);
            }}
            onFocus={() => {
              if (results.length > 0 || searchError) setOpen(true);
            }}
            aria-autocomplete="list"
            aria-expanded={open}
          />
          {searching ? (
            <Loader2
              size={17}
              aria-label="Searching cities"
              style={{
                position: 'absolute',
                right: 12,
                color: 'var(--forest)',
                animation: 'spin 1s linear infinite',
              }}
            />
          ) : (
            query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery(''); setSearchError(null); setSearching(false);
                  setResults([]);
                  setOpen(false);
                }}
                style={{
                  position: 'absolute',
                  right: 10,
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--ink-muted)',
                  cursor: 'pointer',
                  padding: 4,
                }}
              >
                <X size={16} />
              </button>
            )
          )}
        </div>

        {open && query.trim().length >= 2 && (
          <div className="search-dropdown" role="listbox" aria-label="City search results">
            {searching && (
              <div style={{ padding: '12px 14px', fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                Searching locations...
              </div>
            )}
            {!searching && searchError && (
              <div style={{ padding: '12px 14px', fontSize: '0.86rem', color: '#9E1C24' }}>
                {searchError}
              </div>
            )}
            {!searching && !searchError && results.length === 0 && (
              <div style={{ padding: '12px 14px', fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                No matching cities found for &ldquo;{query.trim()}&rdquo;.
              </div>
            )}
            {!searching &&
              results.map((city) => (
                <button
                  key={city.id}
                  type="button"
                  role="option"
                  className="search-option"
                  onClick={() => handleChoose(city)}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <MapPin size={15} color="var(--forest)" aria-hidden="true" />
                    <span>
                      <strong>{city.name}</strong>
                      {city.admin1 ? `, ${city.admin1}` : ''}
                      {city.country ? ` · ${city.country}` : ''}
                    </span>
                  </span>
                  <span className="metric-value" style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                    {city.latitude.toFixed(2)}, {city.longitude.toFixed(2)}
                  </span>
                </button>
              ))}
          </div>
        )}
      </div>

      <div className="chip-row" aria-label="Quick city presets">
        {QUICK_CITIES.map((city) => {
          const isActive =
            selectedCity.name === city.name &&
            Math.abs(selectedCity.latitude - city.latitude) < 0.05;
          return (
            <button
              key={city.id}
              type="button"
              className={`chip-btn ${isActive ? 'active' : ''}`}
              onClick={() => handleChoose(city)}
            >
              {city.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
