import { Navigate, Route, Routes, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import BottomNav from './components/BottomNav.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Review from './pages/Review.jsx';
import Month from './pages/Month.jsx';
import Settings from './pages/Settings.jsx';

function Protected() {
  const { user, loading } = useAuth();
  if (loading) return <div className="splash">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return (
    <div className="shell">
      <main className="page">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}

function Guest({ mode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="splash">Loading…</div>;
  if (user) return <Navigate to="/" replace />;
  return <Auth mode={mode} />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Guest mode="login" />} />
      <Route path="/register" element={<Guest mode="register" />} />
      <Route element={<Protected />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/review" element={<Review />} />
        <Route path="/month" element={<Month />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
