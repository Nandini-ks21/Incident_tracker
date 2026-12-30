import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import IncidentDetail from './pages/IncidentDetail';
import NewIncident from './pages/NewIncident';

export default function App() {
  const { user, logout } = useAuth();
  if (!user) return <AuthPage />;

  return (
    <>
      <header>
        <Link to="/" className="brand">Incident Tracker</Link>
        <nav>
          <Link to="/new" className="button">New incident</Link>
          <span>{user.name}</span>
          <button className="secondary" onClick={logout}>Log out</button>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/new" element={<NewIncident />} />
          <Route path="/incidents/:id" element={<IncidentDetail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
