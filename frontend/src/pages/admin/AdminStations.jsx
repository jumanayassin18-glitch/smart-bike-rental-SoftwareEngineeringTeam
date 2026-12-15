import { useCallback, useEffect, useState } from 'react';
import api from '../../api/client';
import './AdminStations.css';

const INITIAL_FORM = {
  area_id: '1',
  name: '',
  latitude: '',
  longitude: '',
  capacity: '10',
  status: 'active',
};

export default function AdminStations() {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const fetchStations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/stations');
      setStations(Array.isArray(response.data?.stations) ? response.data.stations : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load stations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStations();
  }, [fetchStations]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateStation = async (event) => {
    event.preventDefault();
    setFormError('');
    setFormSuccess('');

    const areaId = Number(form.area_id);
    const latitude = Number(form.latitude);
    const longitude = Number(form.longitude);
    const capacity = Number(form.capacity);

    if (!form.name.trim()) {
      setFormError('Station name is required.');
      return;
    }
    if (!Number.isInteger(areaId) || areaId <= 0) {
      setFormError('Area ID must be a positive whole number (e.g. 1, 2, or 3).');
      return;
    }
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      setFormError('Latitude must be between -90 and 90.');
      return;
    }
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      setFormError('Longitude must be between -180 and 180.');
      return;
    }
    if (!Number.isInteger(capacity) || capacity <= 0) {
      setFormError('Capacity must be a positive whole number.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/stations', {
        area_id: areaId,
        name: form.name.trim(),
        latitude,
        longitude,
        capacity,
        status: form.status,
      });

      setFormSuccess(response.data?.message || 'Station created successfully.');
      setForm(INITIAL_FORM);
      await fetchStations();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          'Failed to create station. Check that the name is unique and the Area ID exists.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="admin-stations-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Stations</h1>
          <p className="page-subtitle">
            View all docking stations and add new stations to the network.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          onClick={fetchStations}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="admin-stations-layout">
        <div className="card admin-stations-form-card">
          <h2>Add New Station</h2>
          {formError && (
            <div className="alert alert-error" role="alert">
              {formError}
            </div>
          )}
          {formSuccess && (
            <div className="alert alert-success" role="status">
              {formSuccess}
            </div>
          )}

          <form className="admin-stations-form" onSubmit={handleCreateStation}>
            <div className="form-field">
              <label htmlFor="station-name">Station Name *</label>
              <input
                id="station-name"
                name="name"
                type="text"
                placeholder="e.g. GIU Main Gate Station"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admin-stations-grid-2">
              <div className="form-field">
                <label htmlFor="station-area-id">Service Area ID *</label>
                <input
                  id="station-area-id"
                  name="area_id"
                  type="number"
                  min="1"
                  step="1"
                  value={form.area_id}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="station-capacity">Capacity *</label>
                <input
                  id="station-capacity"
                  name="capacity"
                  type="number"
                  min="1"
                  step="1"
                  value={form.capacity}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="admin-stations-grid-2">
              <div className="form-field">
                <label htmlFor="station-latitude">Latitude *</label>
                <input
                  id="station-latitude"
                  name="latitude"
                  type="number"
                  step="any"
                  min="-90"
                  max="90"
                  placeholder="30.025000"
                  value={form.latitude}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="station-longitude">Longitude *</label>
                <input
                  id="station-longitude"
                  name="longitude"
                  type="number"
                  step="any"
                  min="-180"
                  max="180"
                  placeholder="31.475000"
                  value={form.longitude}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="station-status">Status *</label>
              <select
                id="station-status"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Adding Station...' : 'Add Station'}
            </button>
          </form>
        </div>

        <div className="card admin-stations-list-card">
          <h2>All Stations ({stations.length})</h2>

          {loading ? (
            <div className="state-box">Loading stations...</div>
          ) : error ? (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          ) : stations.length === 0 ? (
            <div className="state-box">
              No stations found yet. Add your first station using the form.
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Area</th>
                    <th>Coordinates</th>
                    <th>Available / Capacity</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stations.map((station) => (
                    <tr key={station.station_id}>
                      <td>#{station.station_id}</td>
                      <td className="cell-strong">{station.name}</td>
                      <td>Area {station.area_id}</td>
                      <td className="cell-mono">
                        {Number(station.latitude).toFixed(4)}, {Number(station.longitude).toFixed(4)}
                      </td>
                      <td>
                        {station.available_bikes ?? 0} / {station.capacity}
                      </td>
                      <td>
                        <span className={`status-badge status-${station.status}`}>
                          {station.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
