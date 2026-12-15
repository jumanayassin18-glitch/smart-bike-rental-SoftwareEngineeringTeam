import { estimateRideImpact, CO2_KG_PER_KM, CYCLING_KCAL_PER_KM } from './rideMetrics';
import './RideSummary.css';

function displayNumber(value, suffix = '') {
  if (value === undefined || value === null || value === '') return 'Not available';
  const number = Number(value);
  return Number.isFinite(number) ? `${number.toLocaleString(undefined, { maximumFractionDigits: 2 })}${suffix}` : 'Not available';
}

export default function RideSummary({ rental, distanceEvidence }) {
  if (!rental) return null;
  const started = rental.start_time && Date.parse(rental.start_time);
  const finished = rental.end_time && Date.parse(rental.end_time);
  const minutes = Number.isFinite(started) && Number.isFinite(finished)
    ? Math.max(1, Math.ceil((finished - started) / 60000)) : null;
  const usableDistance = (distanceEvidence?.source === 'manual' ||
    (distanceEvidence?.source === 'gps-segments' && !distanceEvidence?.gaps && distanceEvidence?.segments > 0))
    ? Number(rental.distance_km) : null;
  const impact = usableDistance === null ? null : estimateRideImpact(usableDistance);
  return (
    <section className="card daniel-summary" aria-labelledby="ride-summary-title">
      <h1 className="page-title" id="ride-summary-title">Ride completed</h1>
      <p className="page-subtitle">The backend confirmed the rental has ended and the bike should be locked.</p>
      <div className="daniel-summary-grid">
        <div><span>Rental</span><strong>#{rental.rental_id}</strong></div>
        <div><span>Bike</span><strong>#{rental.bike_id}</strong></div>
        <div><span>Duration</span><strong>{minutes === null ? 'Not available' : `${minutes} min`}</strong></div>
        <div><span>Distance (submitted)</span><strong>{displayNumber(rental.distance_km, ' km')}</strong></div>
        <div><span>Price</span><strong>{displayNumber(rental.total_cost)}</strong></div>
        <div><span>Return station</span><strong>{rental.end_station_id ?? 'Not available'}</strong></div>
        <div><span>Estimated CO₂ avoided</span><strong>{impact ? displayNumber(impact.co2SavedKg, ' kg') : 'Not available'}</strong></div>
        <div><span>Estimated calories</span><strong>{impact ? displayNumber(impact.caloriesKcal, ' kcal') : 'Not available'}</strong></div>
      </div>
      <p className="daniel-summary-hint">
        {impact
          ? `Illustrative estimates based on ${distanceEvidence?.source === 'manual' ? 'rider-reported' : 'sampled bike GPS'} distance, not measurements from the API: ${CO2_KG_PER_KM} kg CO₂/km compared with a hypothetical car trip; ${CYCLING_KCAL_PER_KM} kcal/km assuming moderate cycling. Actual values vary.`
          : 'CO₂ and calories cannot be meaningfully estimated without a usable GPS distance. A submitted 0 km means distance is unknown, not necessarily zero travel.'}
      </p>
      <p className="daniel-summary-hint">The backend stores the submitted distance; this project does not have complete GPS trip history or a server-side distance calculation. GPS estimates may undercount travel.</p>
    </section>
  );
}
