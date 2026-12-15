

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

    const startTime = new Date(rental.start_time).getTime();

    if (!rental.start_time || !Number.isFinite(startTime)) {
      setSeconds(0);
      return;
    }

    function updateTimer() {
      setSeconds(
        Math.max(
          0,
          Math.floor((Date.now() - startTime) / 1000)
        )
      );
    }

    updateTimer();

    const timer = setInterval(updateTimer, 1000);

    return () => clearInterval(timer);
  }, [rental]);

  function getStationName(id) {
    const station = stations.find(
      (item) => String(item.station_id) === String(id)
    );

    return station?.name || `Station ${id}`;
  }

  async function handleEndRide(e) {
    e.preventDefault();

    if (!rental || ending) return;

    setError('');

    const selectedStation = stations.find(
      (station) => String(station.station_id) === stationId
    );

    if (!selectedStation) {
      setError('Please select a valid return station.');
      return;
    }

    const distanceValue = Number(distance);

    if (
      distance.trim() === '' ||
      !Number.isFinite(distanceValue) ||
      distanceValue < 0
    ) {
      setError('Please enter a valid distance.');
      return;
    }

    if (!navigator.onLine) {
      setError('You are offline. Reconnect before ending your ride.');
      return;
    }

    const confirmed = window.confirm(
      `End your ride at ${selectedStation.name}?`
    );

    if (!confirmed) return;

    setEnding(true);

    try {
      const response = await api.post(
        `/rentals/${rental.rental_id}/end`,
        {
          end_station_id: Number(stationId),
          distance_km: distanceValue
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

  function formatDuration(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const remainingSeconds = totalSeconds % 60;

    return [hours, minutes, remainingSeconds]
      .map((value) => String(value).padStart(2, '0'))
      .join(':');
  }

  if (loading) {
    return <p>Loading your active ride...</p>;
  }

  if (completed) {
    const start = new Date(completed.start_time).getTime();
    const end = new Date(completed.end_time).getTime();

    const duration =
      completed.start_time &&
      completed.end_time &&
      Number.isFinite(start) &&
      Number.isFinite(end)
        ? Math.max(0, Math.floor((end - start) / 1000))
        : seconds;

    return (
      <section className="ride-flow">
        <h1>Ride Completed</h1>

        <p>Your rental has ended successfully.</p>

        <p>Rental ID: {completed.rental_id}</p>

        <p>Duration: {formatDuration(duration)}</p>

        <p>
          Return station: {
            getStationName(completed.end_station_id ?? stationId)
          }
        </p>

        <p>Distance: {completed.distance_km} km</p>

        <p>
          <strong>
            Total cost: {completed.total_cost}
          </strong>
        </p>

        <Link to="/history">View rental history</Link>

        <p>
          <Link to="/bikes">Find another bike</Link>
        </p>
      </section>
    );
  }

  if (!rental) {
    return (
      <section className="ride-flow">
        <h1>
          {error ? 'Unable to load ride' : 'No Active Ride'}
        </h1>

        {error && <p role="alert">{error}</p>}

        <Link to="/bikes">Find a bike</Link>
      </section>
    );
  }

  return (
    <section className="ride-flow">
      <h1>Active Ride</h1>

      <div className="ride-timer">
        {formatDuration(seconds)}
      </div>

      <p>Rental ID: {rental.rental_id}</p>

      <p>Bike ID: {rental.bike_id}</p>

      <p>
        Start station: {
          getStationName(rental.start_station_id)
        }
      </p>

      <p>Status: {rental.status}</p>

      <form onSubmit={handleEndRide}>
        <label htmlFor="station">
          Return station
        </label>

        <select
          id="station"
          value={stationId}
          onChange={(e) => setStationId(e.target.value)}
          disabled={ending}
          required
        >
          <option value="">
            Select a station
          </option>

          {stations.map((station) => (
            <option
              key={station.station_id}
              value={station.station_id}
            >
              {station.name}
            </option>
          ))}
        </select>

        <label htmlFor="distance">
          Distance travelled (km)
        </label>

        <input
          id="distance"
          type="number"
          min="0"
          step="0.01"
          value={distance}
          onChange={(e) => setDistance(e.target.value)}
          disabled={ending}
          required
        />

        {error && (
          <p role="alert" className="ride-error">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={ending || !stationId}
        >
          {ending
            ? 'Ending ride...'
            : 'End Ride and Lock Bike'}
        </button>
      </form>
    </section>
  );
}

