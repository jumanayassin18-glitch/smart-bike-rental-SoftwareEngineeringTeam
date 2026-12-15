import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../../api/client';
import './AdminBikes.css';

const INITIAL_FORM = {
  company_id: '1',
  station_id: '',
  plate_id: '',
  status: 'available',
  battery_level: '100',
};

export default function AdminBikes() {
  const [bikes, setBikes] = useState([]);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [updatingBikeId, setUpdatingBikeId] = useState(null);
  const [actionError, setActionError] = useState('');

  const stationNameById = useMemo(() => {
    const map = new Map();
    stations.forEach((station) => {
      map.set(station.station_id, station.name);
    });
    return map;
  }, [stations]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [bikesRes, stationsRes] = await Promise.all([
        api.get('/bikes'),
        api.get('/stations'),
      ]);
      setBikes(Array.isArray(bikesRes.data?.bikes) ? bikesRes.data.bikes : []);
      setStations(
        Array.isArray(stationsRes.data?.stations) ? stationsRes.data.stations : []
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load bikes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateBike = async (event) => {
    event.preventDefault();
    setFormError('');
    setFormSuccess('');

    const companyId = Number(form.company_id);
    const batteryLevel = Number(form.battery_level);
    const stationId = form.station_id ? Number(form.station_id) : null;

    if (!form.plate_id.trim()) {
      setFormError('Plate ID is required (e.g. BIKE-0004).');
      return;
    }
    if (!Number.isInteger(companyId) || companyId <= 0) {
      setFormError('Company ID must be a positive whole number (e.g. 1, 2, or 3).');
      return;
    }
    if (!Number.isInteger(batteryLevel) || batteryLevel < 0 || batteryLevel > 100) {
      setFormError('Battery level must be a whole number between 0 and 100.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/bikes', {
        company_id: companyId,
        station_id: stationId,
        plate_id: form.plate_id.trim(),
        status: form.status,
        battery_level: batteryLevel,
      });

      setFormSuccess(response.data?.message || 'Bike created successfully.');
      setForm(INITIAL_FORM);
      await fetchData();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          'Failed to create bike. Check that the Plate ID is unique and Company ID exists.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (bikeId, nextStatus) => {
    setActionError('');
    setUpdatingBikeId(bikeId);
    try {
      const response = await api.patch(`/bikes/${bikeId}/status`, {
        status: nextStatus,
      });
      const updatedBike = response.data?.bike;
      if (updatedBike) {
        setBikes((prev) =>
          prev.map((bike) => (bike.bike_id === bikeId ? updatedBike : bike))
        );
      } else {
        await fetchData();
      }
    } catch (err) {
      setActionError(
        err.response?.data?.message || 'Failed to update bike status.'
      );
    } finally {
      setUpdatingBikeId(null);
    }
  };

  return (
    <section className="admin-bikes-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Bikes</h1>
          <p className="page-subtitle">
            Add bikes to the fleet and toggle bike status between available and maintenance.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          onClick={fetchData}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="admin-bikes-layout">
        <div className="card admin-bikes-form-card">
          <h2>Add New Bike</h2>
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

          <form className="admin-bikes-form" onSubmit={handleCreateBike}>
            <div className="form-field">
              <label htmlFor="bike-plate-id">Plate ID *</label>
              <input
                id="bike-plate-id"
                name="plate_id"
                type="text"
                placeholder="e.g. BIKE-0004"
                value={form.plate_id}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admin-bikes-grid-2">
              <div className="form-field">
                <label htmlFor="bike-company-id">Company ID *</label>
                <input
                  id="bike-company-id"
                  name="company_id"
                  type="number"
                  min="1"
                  step="1"
                  value={form.company_id}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="bike-battery">Battery (%) *</label>
                <input
                  id="bike-battery"
                  name="battery_level"
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={form.battery_level}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="bike-station-id">Station (optional)</label>
              <select
                id="bike-station-id"
                name="station_id"
                value={form.station_id}
                onChange={handleChange}
              >
                <option value="">Unassigned</option>
                {stations.map((station) => (
                  <option key={station.station_id} value={station.station_id}>
                    #{station.station_id} — {station.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="bike-status">Initial Status *</label>
              <select
                id="bike-status"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="available">Available</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Adding Bike...' : 'Add Bike'}
            </button>
          </form>
        </div>

        <div className="card admin-bikes-list-card">
          <h2>Fleet ({bikes.length})</h2>

          {actionError && (
            <div className="alert alert-error" role="alert">
              {actionError}
            </div>
          )}

          {loading ? (
            <div className="state-box">Loading bikes...</div>
          ) : error ? (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          ) : bikes.length === 0 ? (
            <div className="state-box">
              No bikes found yet. Add your first bike using the form.
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Plate</th>
                    <th>Station</th>
                    <th>Battery</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bikes.map((bike) => {
                    const isUpdating = updatingBikeId === bike.bike_id;
                    const nextStatus =
                      bike.status === 'maintenance' ? 'available' : 'maintenance';

                    return (
                      <tr key={bike.bike_id}>
                        <td>#{bike.bike_id}</td>
                        <td className="cell-strong">{bike.plate_id}</td>
                        <td>
                          {bike.station_id
                            ? stationNameById.get(bike.station_id) ||
                              `Station #${bike.station_id}`
                            : 'Unassigned'}
                        </td>
                        <td>{bike.battery_level}%</td>
                        <td>
                          <span className={`status-badge status-${bike.status}`}>
                            {bike.status}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`btn ${
                              nextStatus === 'maintenance'
                                ? 'btn-danger'
                                : 'btn-primary'
                            } bike-action-btn`}
                            disabled={isUpdating}
                            onClick={() => handleUpdateStatus(bike.bike_id, nextStatus)}
                          >
                            {isUpdating
                              ? 'Saving...'
                              : nextStatus === 'maintenance'
                                ? 'Set Maintenance'
                                : 'Set Available'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
