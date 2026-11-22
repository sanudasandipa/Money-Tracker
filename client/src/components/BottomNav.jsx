import { NavLink } from 'react-router-dom';

const I = {
  week: <path d="M4 5h16v14H4zM4 10h16M9 5v14M15 10v9" />,
  review: <path d="M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4" />,
  month: <path d="M5 20V10M10 20V4M15 20v-7M20 20V8" />,
  me: <path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20a7.5 7.5 0 0115 0" />,
};

const tabs = [
  { to: '/', label: 'Week', icon: 'week', end: true },
  { to: '/review', label: 'Review', icon: 'review' },
  { to: '/month', label: 'Month', icon: 'month' },
  { to: '/settings', label: 'Account', icon: 'me' },
];

export default function BottomNav() {
  return (
    <nav className="tabbar" aria-label="Main">
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => 'tab' + (isActive ? ' on' : '')}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {I[t.icon]}
          </svg>
          <span>{t.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
