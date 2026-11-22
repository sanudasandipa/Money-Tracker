import { addDays, toISO, weekLabel, weekStartOf } from '../utils.js';

export default function WeekNav({ weekStart, onChange }) {
  const isCurrent = toISO(weekStart) === toISO(weekStartOf());
  return (
    <div className="weeknav">
      <button className="icon-btn" onClick={() => onChange(addDays(weekStart, -7))} aria-label="Previous week">‹</button>
      <button className="weeknav-label" onClick={() => onChange(weekStartOf())} disabled={isCurrent} title="Jump to this week">
        <strong>{weekLabel(weekStart)}</strong>
        <small>{isCurrent ? 'This week' : 'Tap to go to this week'}</small>
      </button>
      <button className="icon-btn" onClick={() => onChange(addDays(weekStart, 7))} aria-label="Next week">›</button>
    </div>
  );
}
