import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import api from '../api/client';
import RideSummary from '../components/ride/RideSummary';
import { appendGpsSample, emptyTrack, getCoordinates, loadTrack } from '../components/ride/rideMetrics';
import './Ride.css';

// Leaflet's standard marker icons can be missing in Vite; a text marker is self-contained.
const locationIcon = L.divIcon({
  className: 'daniel-location-pin',
  html: '<span aria-hidden="true">🚲</span>',
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

function RecenterMap({ coordinates }) {
  const map = useMap();
  useEffect(() => {
    map.setView(coordinates, Math.max(14, map.getZoom()));
  }, [map, coordinates[0], coordinates[1]]);
  return null;
}

function getSecondsSince(startTime) {
  const timestamp = Date.parse(startTime);
  return Number.isFinite(timestamp) ? Math.max(0, Math.floor((Date.now() - timestamp) / 1000)) : 0;
}

function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = seconds % 60;
  return [hours, minutes, remaining].map(x => String(x).padStart(2, '0')).join(':');
}

function errorMessage(error, fallback) {
  if (!navigator.onLine || !error.response) return 'A connection to the backend is required. Please check your internet and try again.';
  return error.response.data?.message || fallback;
}

function roundedKm(distance) { return Math.round(distance * 100) / 100; }

export default function Ride() {
  const navigationState = useLocation().state;
  const [rental, setRental] = useState(navigationState?.rental || null);
  const [summary, setSummary] = useState(null);
  const [distanceEvidence, setDistanceEvidence] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [stations, setStations] = useState([]);
  const [endStationId, setEndStationId] = useState('');
  const [manualDistance, setManualDistance] = useState('');
  const [useManual, setUseManual] = useState(false);
  const [acknowledgeMissingDistance, setAcknowledgeMissingDistance] = useState(false);
  const [track, setTrack] = useState(emptyTrack);
  const [seconds, setSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const endingRef = useRef(false);
  const mountedRef = useRef(true);
  const trackRef = useRef(emptyTrack());

  // A refresh can recover the active rental from authenticated history.
  useEffect(() => {
    mountedRef.current = true;
    let alive = true;
    const load = async () => {
      setLoading(true);
      try {
        const [rentalsResponse, stationsResponse] = await Promise.all([
          api.get('/rentals/history'), api.get('/stations'),
        ]);
        if (!alive) return;
        const rentals = rentalsResponse.data?.rentals || [];
        const active = rentals.find(item => item.status === 'active') || null;
        setRental(active);
        setStations(stationsResponse.data?.stations || []);
        if (!active) setError('No active rental found. Unlock a bike to begin.');
      } catch (err) {
        if (alive) setError(errorMessage(err, 'Unable to load your ride and stations.'));
      } finally {
        if (alive) setLoading(false);
      }
    };
    void load();
    return () => { alive = false; mountedRef.current = false; };
  }, []);

  // Restore only GPS samples from this particular rental, on this browser/tab.
  useEffect(() => {
    if (!rental?.rental_id || !rental.start_time || summary) return undefined;
    const key = `smartbike:gps-track:${rental.rental_id}`;
    const saved = loadTrack(key);
    trackRef.current = saved;
    setTrack(saved);
    return undefined;
  }, [rental?.rental_id, rental?.start_time, summary]);

  useEffect(() => {
    if (!rental || summary) return undefined;
    const tick = () => setSeconds(getSecondsSince(rental.start_time));
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [rental?.rental_id, rental?.start_time, summary]);

  // One latest-device-position endpoint is NOT GPS history. We accumulate the
  // distinct position updates seen while the page is running, ignoring jitter,
  // stale timestamps and implausible leaps. This can UNDERCOUNT the ride.
  useEffect(() => {
    if (!rental?.bike_id || !rental?.rental_id || !rental?.start_time || summary) return undefined;
    let alive = true;
    let inFlight = false;
    const key = `smartbike:gps-track:${rental.rental_id}`;
    const getLocation = async () => {
      if (!navigator.onLine) {
        if (alive) setLocationError('Offline — live bike location is unavailable.');
        return;
      }
      if (inFlight) return;
      inFlight = true;
      try {
        const response = await api.get(`/bikes/${rental.bike_id}/location`);
        if (!alive) return;
        const point = response.data?.location || null;
        setLocation(point);
        setLocationError('');
        const updated = appendGpsSample(trackRef.current, point, rental.start_time);
        if (updated !== trackRef.current) {
          trackRef.current = updated;
          setTrack(updated);
          try { sessionStorage.setItem(key, JSON.stringify(updated)); } catch { /* storage may be blocked */ }
        }
      } catch (err) {
        if (alive) setLocationError(errorMessage(err, 'Unable to load bike GPS location.'));
      } finally {
        inFlight = false;
      }
    };
    void getLocation();
    const interval = window.setInterval(() => void getLocation(), 8000);
    return () => { alive = false; window.clearInterval(interval); };
  }, [rental?.rental_id, rental?.bike_id, rental?.start_time, summary]);

  const point = useMemo(() => getCoordinates(location), [location]);
  const coordinates = point ? [point.lat, point.lng] : null;
  const hasGpsEstimate = track.segmentCount > 0;
  const gpsDistanceUsable = hasGpsEstimate && track.gaps === 0;
  const hasValidManual = manualDistance.trim() !== '' && Number.isFinite(Number(manualDistance)) && Number(manualDistance) > 0;
  const chosenDistance = useManual ? (hasValidManual ? Number(manualDistance) : null) :
    (gpsDistanceUsable ? roundedKm(track.distanceKm) : null);
  const distanceMissing = chosenDistance === null;

  const endRide = async (event) => {
    event.preventDefault();
    if (endingRef.current || !rental) return;
    setError('');
    const stationId = Number(endStationId);
    if (!Number.isSafeInteger(stationId) || stationId <= 0) {
      setError('Please select a return station.');
      return;
    }
    if (useManual && !hasValidManual) {
      setError('Enter a positive, known ride distance in kilometres, or turn off manual distance.');
      return;
    }
    if (distanceMissing && !acknowledgeMissingDistance) {
      setError('Please acknowledge that GPS distance is unavailable and the API will receive 0 km as an unknown-distance placeholder.');
      return;
    }
    if (!navigator.onLine) {
      setError('You cannot end a rental offline. Reconnect to the internet first.');
      return;
    }
    endingRef.current = true;
    setSubmitting(true);
    const evidence = distanceMissing
      ? { source: 'unknown' }
      : useManual
        ? { source: 'manual', segments: 0, gaps: 0 }
        : { source: 'gps-segments', segments: track.segmentCount, gaps: track.gaps };
    try {
      const { data } = await api.post(`/rentals/${rental.rental_id}/end`, {
        end_station_id: stationId,
        distance_km: chosenDistance ?? 0,
      });
      if (!data?.rental || data.rental.status !== 'completed') {
        throw new Error('The backend did not confirm that this rental was completed.');
      }
      if (!mountedRef.current) return;
      setDistanceEvidence(evidence);
      setSummary(data.rental);
      setRental(null);
      try { sessionStorage.removeItem(`smartbike:gps-track:${rental.rental_id}`); } catch { /* optional cleanup */ }
    } catch (err) {
      if (mountedRef.current) setError(err.response ? errorMessage(err, 'Could not end rental.') : (err.message || errorMessage(err, 'Could not end rental.')));
    } finally {
      endingRef.current = false;
      if (mountedRef.current) setSubmitting(false);
    }
  };

  if (summary) {
    return (
      <section className="daniel-ride" aria-label="Completed rental summary">
        <RideSummary rental={summary} distanceEvidence={distanceEvidence} />
        <div className="daniel-ride-actions">
          <Link to="/history" className="btn btn-outline">View ride history</Link>
          <Link to="/stations" className="btn btn-primary">Find another bike</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="daniel-ride" aria-labelledby="ride-title">
      <header className="page-header">
        <div>
          <h1 className="page-title" id="ride-title">Active ride</h1>
          <p className="page-subtitle">Track your bike and return it to a station when finished.</p>
        </div>
      </header>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {loading && <div className="state-box" role="status">Loading your rental…</div>}
      {!loading && !rental ? (
        <div className="card daniel-ride-empty">
          <p>No active rental is available.</p>
          <Link to="/bikes" className="btn btn-primary">Browse bikes</Link>
        </div>
      ) : null}
      {rental && (
        <>
          <div className="daniel-ride-info card">
            <div><span>Rental</span><strong>#{rental.rental_id}</strong></div>
            <div><span>Bike</span><strong>#{rental.bike_id}</strong></div>
            <div><span>Elapsed time</span><strong aria-live="off">{formatDuration(seconds)}</strong></div>
            <div><span>Status</span><strong>{rental.status}</strong></div>
          </div>
          <div className="card daniel-ride-location">
            <h2>Bike location</h2>
            {locationError && <p className="daniel-ride-note" role="status">{locationError}</p>}
            {coordinates ? (
              <>
                <MapContainer center={coordinates} zoom={15} className="daniel-bike-map" scrollWheelZoom={false}>
                  <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={coordinates} icon={locationIcon} />
                  <RecenterMap coordinates={coordinates} />
                </MapContainer>
                <p className="daniel-ride-note">Last device GPS update: {location.location_updated_at ? new Date(location.location_updated_at).toLocaleString() : 'unknown'}</p>
              </>
            ) : (
              <div className="state-box">No GPS coordinates have been reported for this bike yet. The map will appear when the device sends a location.</div>
            )}
            <div className="daniel-distance-panel" aria-live="polite">
              <strong>GPS distance observed: {hasGpsEstimate ? `${roundedKm(track.distanceKm).toFixed(2)} km` : 'Not enough points yet'}</strong>
              <p className="daniel-ride-note">
                {hasGpsEstimate
                  ? `${track.segmentCount} valid movement segments. ${track.gaps ? `${track.gaps} gap(s)/unreliable jumps; estimate is incomplete.` : 'Approximate sampled route; may miss travel between updates or while this page is closed.'}`
                  : 'Requires at least two distinct, timestamped bike-device GPS updates after this rental began. Stationary readings and GPS noise are ignored.'}
              </p>
            </div>
          </div>
          <form className="card daniel-end-form" onSubmit={endRide}>
            <h2>End rental</h2>
            <label className="form-field">
              <span>Return station</span>
              <select value={endStationId} onChange={event => setEndStationId(event.target.value)} required>
                <option value="">Choose a station</option>
                {stations.map(station => (
                  <option key={station.station_id} value={station.station_id}>
                    {station.name} (#{station.station_id})
                  </option>
                ))}
              </select>
            </label>
            <label className="daniel-checkbox-row">
              <input type="checkbox" checked={useManual} onChange={event => { setUseManual(event.target.checked); setAcknowledgeMissingDistance(false); }} />
              <span>Use an independently known distance instead (optional)</span>
            </label>
            {useManual && (
              <label className="form-field">
                <span>Known distance (km, rider supplied)</span>
                <input type="number" min="0.01" step="0.01" inputMode="decimal" value={manualDistance}
                  onChange={event => setManualDistance(event.target.value)} placeholder="e.g. 2.50" required />
              </label>
            )}
            <p className="daniel-ride-note">
              {useManual
                ? 'Manual distance is self-reported, not verified by the bike GPS or backend.'
                : gpsDistanceUsable
                  ? `The app will send approximately ${roundedKm(track.distanceKm).toFixed(2)} km based on the sampled GPS positions. This may undercount travel.`
                  : 'A complete usable GPS estimate is unavailable. Your backend currently requires a distance_km number, so it will receive 0 as an unknown-distance placeholder if you choose to proceed.'}
            </p>
            {distanceMissing && !useManual && (
              <label className="daniel-checkbox-row">
                <input type="checkbox" checked={acknowledgeMissingDistance} onChange={event => setAcknowledgeMissingDistance(event.target.checked)} />
                <span>I understand the trip distance is unknown and will be saved as 0 km by the current backend.</span>
              </label>
            )}
            <button type="submit" className="btn btn-danger" disabled={submitting || !rental || !endStationId || (distanceMissing && !acknowledgeMissingDistance)}>
              {submitting ? 'Ending rental…' : 'End ride and lock bike'}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
