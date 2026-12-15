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
        Placeholder route (<code>{routePath}</code>) — ready for teammate page integration.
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
        {/* Taline can place <OfflineBanner /> and <InstallButton /> right here above <main> */}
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
                  <TeammatePagePlaceholder title="Stations" routePath="/stations" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bikes"
              element={
                <ProtectedRoute>
                  <TeammatePagePlaceholder title="Bikes" routePath="/bikes" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/unlock/:bikeId"
              element={
                <ProtectedRoute>
                  <TeammatePagePlaceholder title="Unlock Bike (QR)" routePath="/unlock/:bikeId" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ride"
              element={
                <ProtectedRoute>
                  <TeammatePagePlaceholder title="Active Ride" routePath="/ride" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <TeammatePagePlaceholder title="Ride History" routePath="/history" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <TeammatePagePlaceholder title="Profile & Stats" routePath="/profile" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/report"
              element={
                <ProtectedRoute>
                  <TeammatePagePlaceholder title="Report Damage" routePath="/report" />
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
