import { Link } from 'react-router-dom';

import { useEffect, useState } from "react";
import api from "../api/client";
import "./Bikes.css";

function Bikes() {
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchBikes = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/bikes");
        setBikes(response.data.bikes || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load bikes. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBikes();
  }, []);

  const filteredBikes = bikes.filter((bike) =>
    String(bike.bike_id).includes(search) ||
    String(bike.plate_id || "").toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <div className="bikes-message">Loading bikes...</div>;
  }

  if (error) {
    return <div className="bikes-message bikes-error">{error}</div>;
  }

  return (
    <main className="bikes-page">
      <header className="bikes-header">
        <div>
          <p className="bikes-eyebrow">SMART BIKE RENTAL</p>
          <h1>Available Bikes</h1>
          <p>Explore bikes and check their current condition.</p>
        </div>

        <span className="bikes-count">{bikes.length} Bikes</span>
      </header>

      <div className="bikes-search">
        <input
          type="text"
          placeholder="Search by bike ID or plate number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search bikes"
        />
      </div>

      {filteredBikes.length === 0 ? (
        <div className="bikes-message">
          <h2>No bikes found</h2>
          <p>Try searching with another bike ID or plate number.</p>
        </div>
      ) : (
        <section className="bikes-grid">
          {filteredBikes.map((bike) => (
            <article className="bike-card" key={bike.bike_id}>
              <div className="bike-card-top">
                <div>
                  <span className="bike-label">BIKE</span>
                  <h2>Bike #{bike.bike_id}</h2>
                </div>

                <span className="bike-status">
                  {bike.status || "Unknown"}
                </span>
              </div>

              <div className="bike-details">
                <div className="bike-detail">
                  <span>Plate number</span>
                  <strong>{bike.plate_id || "â€”"}</strong>
                </div>

                <div className="bike-detail">
                  <span>Battery level</span>
                  <strong>
                    {bike.battery_level != null
                      ? `${bike.battery_level}%`
                      : "â€”"}
                  </strong>
                </div>

                <div className="bike-detail">
                  <span>Station ID</span>
                  <strong>{bike.station_id ?? "â€”"}</strong>
                </div>

                <div className="bike-detail">
                  <span>Locked</span>
                  <strong>{bike.is_locked ? "Yes" : "No"}</strong>
                </div>
              </div>
                          {bike.status === "available" && (
                <Link
                  className="btn"
                  to={`/unlock/${bike.bike_id}`}
                >
                  Unlock Bike
                </Link>
              )}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default Bikes;

