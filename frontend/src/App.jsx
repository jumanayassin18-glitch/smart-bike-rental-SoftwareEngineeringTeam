import InstallButton from './components/InstallButton';
import OfflineBanner from './components/OfflineBanner';
import Unlock from './pages/Unlock';
import History from './pages/History';
import Ride from './pages/Ride';
import Bikes from './pages/Bikes';
import Profile from './pages/Profile';
import Stations from './pages/Stations';
import Report from './pages/Report';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

import Login from './pages/Login';
import Register from './pages/Register';
import AdminStations from './pages/admin/AdminStations';
import AdminBikes from './pages/admin/AdminBikes';
import AdminReports from './pages/admin/AdminReports';
import AdminStats from './pages/admin/AdminStats';

// Temporary placeholder component for teammates' pages.
// At final integration, replace each placeholder route with the teammate's real default-exported page.
function TeammatePagePlaceholder({ title, routePath }) {
  return (
    <section className="card">
      <h1 className="page-title">{title}</h1>
      <p className="page-subtitle">
        Placeholder route (<code>{routePath}</code>) â€” ready for teammate page integration.
      </p>
    </section>
  );
}

function HomeRedirect() {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={isAdmin ? '/admin/stats' : '/stations'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <OfflineBanner />
        <InstallButton />
        
        <main className="app-main">
          <Routes>
            {/* Default landing redirect */}
            <Route path="/" element={<HomeRedirect />} />

            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected rider routes (temporary placeholders until teammates merge their pages) */}
            <Route
              path="/stations"
              element={
                <ProtectedRoute>
                  <Stations />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bikes"
              element={
                <ProtectedRoute>
                  <Bikes />
                </ProtectedRoute>
              }
            />
            <Route
              path="/unlock/:bikeId"
              element={
                <ProtectedRoute>
                  <Unlock />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ride"
              element={
                <ProtectedRoute>
                  <Ride />
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <History />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/report"
              element={
                <ProtectedRoute>
                  <Report />
                </ProtectedRoute>
              }
            />

            {/* Admin-only routes */}
            <Route
              path="/admin/stations"
              element={
                <ProtectedRoute role="admin">
                  <AdminStations />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/bikes"
              element={
                <ProtectedRoute role="admin">
                  <AdminBikes />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute role="admin">
                  <AdminReports />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/stats"
              element={
                <ProtectedRoute role="admin">
                  <AdminStats />
                </ProtectedRoute>
              }
            />

            {/* Fallback for unknown routes */}
            <Route path="*" element={<HomeRedirect />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}


