
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import './RideFlow.css';

export default function Ride() {
  const [rental, setRental] = useState(null);
  const [stations, setStations] = useState([]);
  const [stationId, setStationId] = useState('');
  const [distance, setDistance] = useState('0');
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(true);
  const [ending, setEnding] = useState(false);
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState(null);

  useEffect(() => {
    async function loadRide() {
      try {
        const [rentalsResponse, stationsResponse] =
          await Promise.all([
            api.get('/rentals'),
            api.get('/stations')
          ]);

        const rentals = rentalsResponse.data.rentals || [];

        setRental(
          rentals.find((item) => item.status === 'active') || null
        );

        setStations(stationsResponse.data.stations || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load your ride.'
        );
      } finally {
        setLoading(false);
      }
    }

    loadRide();
  }, []);

  useEffect(() => {
    if (!rental) return;

    function updateTimer() {
      setSeconds(
        Math.max(
          0,
          Math.floor(
            (Date.now() - new Date(rental.start_time).getTime()) / 1000
          )
        )
      );
    }

    updateTimer();
    const timer = setInterval(updateTimer, 1000);

    return () => clearInterval(timer);
  }, [rental]);

  async function handleEndRide(e) {
    e.preventDefault();
    if (!rental || ending) return;

    setEnding(true);
    setError('');

    try {
      const response = await api.post(
        `/rentals/${rental.rental_id}/end`,
        {
          end_station_id: Number(stationId),
          distance_km: Number(distance)
        }
      );

      setCompleted(response.data.rental);
      setRental(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to end your rental. Check your rental history before retrying.'
      );
    } finally {
      setEnding(false);
    }
  }

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  const timerText = [hours, minutes, remainingSeconds]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');

  if (loading) {
    return <p>Loading your active ride...</p>;
  }

  if (completed) {
    return (
      <section className="ride-flow">
        <h1>Ride Completed</h1>
        <p>Your rental has ended successfully.</p>
        <p>Rental ID: {completed.rental_id}</p>
        <p>Distance: {completed.distance_km} km</p>
        <p>Total cost: {completed.total_cost}</p>
        <Link to="/history">View rental history</Link>
      </section>
    );
  }

  if (!rental) {
    return (
      <section className="ride-flow">
        <h1>{error ? 'Unable to load ride' : 'No Active Ride'}</h1>
        {error && <p role="alert">{error}</p>}
        <Link to="/bikes">Find a bike</Link>
      </section>
    );
  }

  return (
    <section className="ride-flow">
      <h1>Active Ride</h1>

      <div className="ride-timer">{timerText}</div>

      <p>Rental ID: {rental.rental_id}</p>
      <p>Bike ID: {rental.bike_id}</p>
      <p>Start station: {rental.start_station_id}</p>
      <p>Status: {rental.status}</p>

      <form onSubmit={handleEndRide}>
        <label htmlFor="station">Return station</label>

        <select
          id="station"
          value={stationId}
          onChange={(e) => setStationId(e.target.value)}
          required
        >
          <option value="">Select a station</option>

          {stations.map((station) => (
            <option
              key={station.station_id}
              value={station.station_id}
            >
              {station.name}
            </option>
          ))}
        </select>

        <label htmlFor="distance">Distance travelled (km)</label>

        <input
          id="distance"
          type="number"
          min="0"
          step="0.01"
          value={distance}
          onChange={(e) => setDistance(e.target.value)}
          required
        />

        {error && <p role="alert" className="ride-error">{error}</p>}

        <button disabled={ending || !stationId}>
          {ending ? 'Ending ride...' : 'End Ride and Lock Bike'}
        </button>
      </form>
    </section>
  );
}
