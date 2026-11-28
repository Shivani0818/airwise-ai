import { Sparkles } from 'lucide-react';

export function GeminiBadge({ label = 'Gemini AI' }) {
  return (
    <span className="badge badge-gemini">
      <Sparkles size={13} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
