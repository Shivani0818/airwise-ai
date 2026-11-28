import { useState } from 'react';
import { Bot, MessageSquare, Send, Sparkles, X } from 'lucide-react';
import { useAirQuality } from '../../context/AirQualityContext';
import { buildAssistantRequest, GEMINI_STATUS, requestGemini } from '../../services/geminiPlaceholderService';

const SUGGESTED_QUESTIONS = [
  'Is it safe for my kids to play outside today?',
  'How can we cut indoor cooking smoke without buying a purifier?',
  'What is the cleanest way to commute 12 km during smog?',
  'When should we ventilate rooms during winter smog?',
];

export function AiAssistantWidget() {
  const { selectedCity, airQuality } = useAirQuality();
  const [isOpen, setIsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! Ask me about smog, household routines, indoor air or sustainable travel. Include your household needs for more personalized advice.',
    },
  ]);

  const handleSend = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || busy) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setBusy(true);
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    const payload = buildAssistantRequest(trimmed, selectedCity, airQuality);
    payload.history = messages.filter(m => m.id !== 'welcome').slice(-6).map(({role,text})=>({role,text}));
    try {
      const reply = await requestGemini(payload);
      setMessages(prev => [...prev, {id: `assistant-${Date.now()}`, role:'assistant', text:reply, meta:payload.promptPreview}]);
    } catch (error) {
      setMessages(prev => [...prev, {id:`error-${Date.now()}`, role:'assistant', text:error.message}]);
    } finally { setBusy(false); }
  };

  return (
    <>
      {isOpen && (
        <section
          className="ai-drawer"
          aria-label="AirWise AI Assistant"
          role="dialog"
          aria-modal="false"
        >
          <div className="ai-drawer-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: 'var(--sage)',
                  color: 'var(--forest)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Bot size={19} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>AirWise AI Assistant</div>
                <div style={{ fontSize: '0.73rem', color: 'var(--sage)' }}>
                  Gemini AI · Context: {selectedCity.name}
                </div>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close AI Assistant"
              onClick={() => setIsOpen(false)}
              style={{
                border: 'none',
                background: 'rgba(255,255,255,0.15)',
                color: '#fff',
                width: 30,
                height: 30,
                borderRadius: 8,
                cursor: 'pointer',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <X size={16} />
            </button>
          </div>

          <div
            style={{
              padding: '9px 14px',
              background: '#fff8eb',
              borderBottom: '1px solid #f0d399',
              fontSize: '0.78rem',
              color: '#6b4700',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Sparkles size={14} style={{ flexShrink: 0 }} />
            <span>{GEMINI_STATUS.notice}</span>
          </div>

          <div className="ai-messages" aria-live="polite">
            {messages.map((msg) => (
              <div key={msg.id} className={`ai-bubble ${msg.role}`}>
                <div style={{whiteSpace:"pre-wrap"}}>{msg.text}</div>
                {msg.meta && (
                  <div
                    style={{
                      marginTop: 8,
                      paddingTop: 7,
                      borderTop: '1px dashed var(--border-strong)',
                      fontSize: '0.74rem',
                      color: 'var(--ink-muted)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    Request context: {msg.meta.location} · Modeled AQI:{' '}
                    {msg.meta.modeledUsAqi ?? 'Unavailable'}
                  </div>
                )}
              </div>
            ))}

            {busy && <p>Generating guidance…</p>}
            <div style={{ marginTop: 4 }}>
              <div
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  color: 'var(--ink-muted)',
                  marginBottom: 6,
                }}
              >
                Suggested questions:
              </div>
              <div className="chip-row">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="chip-btn"
                    style={{ fontSize: '0.76rem', textAlign: 'left' }}
                    disabled={busy} onClick={() => handleSend(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <form
            className="ai-composer"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              className="input"
              placeholder="Ask about smog routines, purifiers, or routes..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Ask AirWise AI Assistant"
            />
            <button type="submit" className="btn btn-primary" disabled={busy} aria-label="Send message">
              <Send size={16} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="ai-fab"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close AirWise AI Assistant' : 'Open AirWise AI Assistant'}
      >
        <MessageSquare size={18} aria-hidden="true" />
        <span>Ask AirWise AI</span>
      </button>
    </>
  );
}
