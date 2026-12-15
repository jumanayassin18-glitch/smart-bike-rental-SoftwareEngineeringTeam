

import { useEffect, useState } from "react";
import api from "../api/client";
import "./Stations.css";

function Stations() {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // Retrieve stations from the backend
  useEffect(() => {
    const fetchStations = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/stations");

        setStations(response.data.stations || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load stations. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStations();
  }, []);

  // Filter stations by name
  const filteredStations = stations.filter((station) =>
    station.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="stations-message">
        <p>Loading stations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="stations-message stations-error">
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <main className="stations-page">
      <header className="stations-header">
        <div>
          <p className="stations-eyebrow">SMART BIKE RENTAL</p>
          <h1>Bike Stations</h1>
          <p>Find a station and check bike availability.</p>
        </div>

        <span className="stations-count">
          {stations.length} Stations
        </span>
      </header>

      <div className="stations-search">
        <input
          type="text"
          placeholder="Search stations by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search stations"
        />
      </div>

      {stations.length === 0 ? (
        <div className="stations-message">
          <h2>No stations available</h2>
          <p>There are currently no stations to display.</p>
        </div>
      ) : filteredStations.length === 0 ? (
        <div className="stations-message">
          <h2>No matching stations</h2>
          <p>Try searching with another name.</p>
        </div>
      ) : (
        <section className="stations-grid">
          {filteredStations.map((station) => (
            <article
              className="station-card"
              key={station.station_id}
            >
              <div className="station-card-top">
                <div>
                  <span className="station-label">STATION</span>
                  <h2>{station.name}</h2>
                </div>

                <span className="station-id">
                  #{station.station_id}
                </span>
              </div>

              <div className="station-details">
                <div className="station-detail">
                  <span>Available bikes</span>
                  <strong>
                    {station.available_bikes ?? "—"}
                  </strong>
                </div>

                <div className="station-detail">
                  <span>Capacity</span>
                  <strong>{station.capacity ?? "—"}</strong>
                </div>

                <div className="station-detail">
                  <span>Status</span>
                  <strong>{station.status || "—"}</strong>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default Stations;
