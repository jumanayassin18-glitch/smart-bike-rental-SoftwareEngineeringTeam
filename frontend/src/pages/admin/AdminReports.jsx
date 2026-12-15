import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../../api/client';
import './AdminReports.css';

function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
}

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/reports');
      setReports(Array.isArray(response.data?.reports) ? response.data.reports : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load damage reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const filteredReports = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return reports;
    return reports.filter((report) =>
      [
        report.reference_no,
        report.plate_id,
        report.reporter_name,
        report.reporter_email,
        report.description,
        report.bike_status,
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(term))
    );
  }, [reports, query]);

  return (
    <section className="admin-reports-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Damage Reports</h1>
          <p className="page-subtitle">
            Review bike damage reports submitted by riders.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          onClick={fetchReports}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="card">
        <div className="admin-reports-toolbar">
          <div className="form-field admin-reports-search">
            <label htmlFor="report-search">Search reports</label>
            <input
              id="report-search"
              type="search"
              placeholder="Filter by reference, bike plate, rider, or description..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <span className="admin-reports-count">
            Showing {filteredReports.length} of {reports.length}
          </span>
        </div>

        {loading ? (
          <div className="state-box">Loading damage reports...</div>
        ) : error ? (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="state-box">
            {reports.length === 0
              ? 'No damage reports have been submitted yet.'
              : 'No damage reports match your search.'}
          </div>
        ) : (
          <div className="admin-reports-list">
            {filteredReports.map((report) => (
              <article key={report.report_id} className="report-item">
                <div className="report-item-top">
                  <div className="report-item-ids">
                    <span className="report-ref">{report.reference_no}</span>
                    <span className="report-bike">
                      {report.plate_id} (Bike #{report.bike_id})
                    </span>
                    {report.bike_status && (
                      <span className={`status-badge status-${report.bike_status}`}>
                        {report.bike_status}
                      </span>
                    )}
                  </div>
                  <time className="report-time" dateTime={report.reported_at}>
                    {formatDateTime(report.reported_at)}
                  </time>
                </div>

                <p className="report-description">{report.description}</p>

                <div className="report-meta">
                  <span>
                    <strong>Reporter:</strong> {report.reporter_name} ({report.reporter_email})
                  </span>
                  {report.latitude !== null &&
                    report.latitude !== undefined &&
                    report.longitude !== null &&
                    report.longitude !== undefined && (
                      <span>
                        <strong>Location:</strong> {Number(report.latitude).toFixed(4)},{' '}
                        {Number(report.longitude).toFixed(4)}
                      </span>
                    )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
