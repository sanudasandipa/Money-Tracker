import { CATEGORIES } from '../utils.js';

// The signature element: one bar showing how the week's money split across the four Kakeibo columns.
export default function InkBar({ by, total }) {
  return (
    <div className="inkbar" role="img" aria-label="Spending split by category">
      {total > 0 ? (
        CATEGORIES.map((c) => (by[c.key] > 0 ? <span key={c.key} style={{ flexGrow: by[c.key], background: c.color }} /> : null))
      ) : (
        <span className="empty" />
      )}
    </div>
  );
}
