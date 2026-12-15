
import { useState } from "react";
import api from "../api/client";
import "./Report.css";

function Report() {
  const [bikeId, setBikeId] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post("/reports", {
        bike_id: Number(bikeId),
        description
      });

      const report = response.data.report;

      setSuccess(
        `Report submitted successfully! Reference number: ${
          report?.reference_no || report?.report_id
        }`
      );

      setBikeId("");
      setDescription("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit your report. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="report-page">
      <header className="report-header">
        <p className="report-eyebrow">CUSTOMER SUPPORT</p>
        <h1>Report a Problem</h1>
        <p>
          Tell us about an issue with a bike so our team can look into it.
        </p>
      </header>

      <form className="report-form" onSubmit={handleSubmit}>
        <div className="report-field">
          <label htmlFor="bike_id">Bike ID</label>
          <input
            id="bike_id"
            type="number"
            min="1"
            value={bikeId}
            onChange={(e) => setBikeId(e.target.value)}
            placeholder="Enter the bike ID"
            required
          />
        </div>

        <div className="report-field">
          <label htmlFor="description">Describe the problem</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain what happened..."
            rows="6"
            required
          />
        </div>

        {error && <p className="report-error">{error}</p>}
        {success && <p className="report-success">{success}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Report"}
        </button>
      </form>
    </main>
  );
}

export default Report;
