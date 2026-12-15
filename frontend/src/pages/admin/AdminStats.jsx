import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import './AdminStats.css';

function percent(part, total) {
  if (!total || total <= 0) return 0;
  return Math.min(100, Math.round((Number(part) / Number(total)) * 100));
}

export default function AdminStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/admin/stats');
      setStats(response.data?.stats || null);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load system statistics.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const users = stats?.users || {};
  const bikes = stats?.bikes || {};
  const stations = stats?.stations || {};
  const rentals = stats?.rentals || {};
  const damageReports = stats?.damage_reports || {};

  const maintenanceOrOtherBikes = Math.max(
    0,
    Number(bikes.total_bikes || 0) -
      Number(bikes.available_bikes || 0) -
      Number(bikes.rented_bikes || 0)
  );

  return (
    <section className="admin-stats-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Statistics</h1>
          <p className="page-subtitle">
            Live overview of users, bikes, stations, rentals, and damage reports.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          onClick={fetchStats}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {loading ? (
        <div className="state-box">Loading system statistics...</div>
      ) : error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : !stats ? (
        <div className="state-box">No statistics data returned from the server.</div>
      ) : (
        <>
          <div className="stats-kpi-grid">
            <div className="card stats-kpi-card">
              <span className="stats-kpi-label">Total Bikes</span>
              <strong className="stats-kpi-value">{bikes.total_bikes ?? 0}</strong>
              <span className="stats-kpi-sub">
                {bikes.available_bikes ?? 0} available · {bikes.rented_bikes ?? 0} rented
              </span>
            </div>

            <div className="card stats-kpi-card">
              <span className="stats-kpi-label">Total Rentals</span>
              <strong className="stats-kpi-value">{rentals.total_rentals ?? 0}</strong>
              <span className="stats-kpi-sub">
                {rentals.active_rentals ?? 0} active · {rentals.completed_rentals ?? 0} completed
              </span>
            </div>

            <div className="card stats-kpi-card">
              <span className="stats-kpi-label">Total Stations</span>
              <strong className="stats-kpi-value">{stations.total_stations ?? 0}</strong>
              <span className="stats-kpi-sub">Active docking network</span>
            </div>

            <div className="card stats-kpi-card">
              <span className="stats-kpi-label">Total Users</span>
              <strong className="stats-kpi-value">{users.total_users ?? 0}</strong>
              <span className="stats-kpi-sub">
                {users.total_riders ?? 0} riders · {users.total_admins ?? 0} admins
              </span>
            </div>

            <div className="card stats-kpi-card">
              <span className="stats-kpi-label">Total Revenue</span>
              <strong className="stats-kpi-value">
                {Number(rentals.total_revenue || 0).toFixed(2)} EGP
              </strong>
              <span className="stats-kpi-sub">
                {Number(rentals.total_distance_km || 0).toFixed(2)} km total distance
              </span>
            </div>

            <div className="card stats-kpi-card stats-kpi-alert">
              <span className="stats-kpi-label">Damage Reports</span>
              <strong className="stats-kpi-value">
                {damageReports.total_damage_reports ?? 0}
              </strong>
              <span className="stats-kpi-sub">
                <Link to="/admin/reports">View all reports</Link>
              </span>
            </div>
          </div>

          <div className="stats-breakdown-grid">
            <div className="card">
              <h2>Fleet Status Breakdown</h2>
              <div className="stats-bar-row">
                <div className="stats-bar-label">
                  <span>Available</span>
                  <span>
                    {bikes.available_bikes ?? 0} (
                    {percent(bikes.available_bikes, bikes.total_bikes)}%)
                  </span>
                </div>
                <div className="stats-bar-track">
                  <div
                    className="stats-bar-fill stats-bar-gold"
                    style={{
                      width: `${percent(bikes.available_bikes, bikes.total_bikes)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="stats-bar-row">
                <div className="stats-bar-label">
                  <span>Rented</span>
                  <span>
                    {bikes.rented_bikes ?? 0} (
                    {percent(bikes.rented_bikes, bikes.total_bikes)}%)
                  </span>
                </div>
                <div className="stats-bar-track">
                  <div
                    className="stats-bar-fill stats-bar-ink"
                    style={{
                      width: `${percent(bikes.rented_bikes, bikes.total_bikes)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="stats-bar-row">
                <div className="stats-bar-label">
                  <span>Maintenance / Other</span>
                  <span>
                    {maintenanceOrOtherBikes} (
                    {percent(maintenanceOrOtherBikes, bikes.total_bikes)}%)
                  </span>
                </div>
                <div className="stats-bar-track">
                  <div
                    className="stats-bar-fill stats-bar-red"
                    style={{
                      width: `${percent(maintenanceOrOtherBikes, bikes.total_bikes)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="card">
              <h2>Quick Admin Actions</h2>
              <p className="stats-actions-desc">
                Jump directly to fleet and station management tools.
              </p>
              <div className="stats-actions-list">
                <Link to="/admin/stations" className="btn btn-primary">
                  Manage Stations
                </Link>
                <Link to="/admin/bikes" className="btn btn-primary">
                  Manage Bikes
                </Link>
                <Link to="/admin/reports" className="btn btn-danger">
                  Review Damage Reports
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
