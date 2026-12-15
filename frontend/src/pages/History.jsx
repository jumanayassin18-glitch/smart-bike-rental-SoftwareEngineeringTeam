
import { useEffect, useState } from "react";
import api from "../api/client";
import "./History.css";

function History() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/rentals/history");
        setRentals(response.data.rentals || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load rental history. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return <div className="history-message">Loading rental history...</div>;
  }

  if (error) {
    return <div className="history-message history-error">{error}</div>;
  }

  return (
    <main className="history-page">
      <header className="history-header">
        <p className="history-eyebrow">YOUR ACTIVITY</p>
        <h1>Rental History</h1>
        <p>Review your previous and current bike rentals.</p>
      </header>

      {rentals.length === 0 ? (
        <div className="history-message">
          <h2>No rentals yet</h2>
          <p>Your rental history will appear here when you rent a bike.</p>
        </div>
      ) : (
        <section className="history-list">
          {rentals.map((rental) => (
            <article className="rental-card" key={rental.rental_id}>
              <div className="rental-card-header">
                <div>
                  <span className="rental-label">RENTAL</span>
                  <h2>Rental #{rental.rental_id}</h2>
                </div>
                <span className="rental-status">
                  {rental.status || "Unknown"}
                </span>
              </div>

              <div className="rental-details">
                <div>
                  <span>Bike ID</span>
                  <strong>{rental.bike_id ?? "—"}</strong>
                </div>

                <div>
                  <span>Start station ID</span>
                  <strong>{rental.start_station_id ?? "—"}</strong>
                </div>

                <div>
                  <span>End station ID</span>
                  <strong>{rental.end_station_id ?? "—"}</strong>
                </div>

                <div>
                  <span>Distance</span>
                  <strong>
                    {rental.distance_km != null
                      ? `${rental.distance_km} km`
                      : "—"}
                  </strong>
                </div>

                <div>
                  <span>Total cost</span>
                  <strong>
                    {rental.total_cost != null
                      ? `${rental.total_cost}`
                      : "—"}
                  </strong>
                </div>

                <div>
                  <span>Start time</span>
                  <strong>
                    {rental.start_time
                      ? new Date(rental.start_time).toLocaleString()
                      : "—"}
                  </strong>
                </div>

                <div>
                  <span>End time</span>
                  <strong>
                    {rental.end_time
                      ? new Date(rental.end_time).toLocaleString()
                      : "Not finished"}
                  </strong>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default History;
