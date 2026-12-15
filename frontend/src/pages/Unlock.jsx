
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import './RideFlow.css';

export default function Unlock() {
  const { bikeId } = useParams();
  const navigate = useNavigate();

  const [qrPayload, setQrPayload] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleUnlock(e) {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError('');

    try {
      await api.post(`/bikes/${bikeId}/unlock`, {
        qr_payload: qrPayload.trim()
      });

      navigate('/ride', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to unlock the bike. Check your active ride before retrying.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="ride-flow">
      <h1>Unlock Bike #{bikeId}</h1>
      <p>Enter the QR payload to start your rental.</p>

      <form onSubmit={handleUnlock}>
        <label htmlFor="qrPayload">QR payload</label>
        <input
          id="qrPayload"
          value={qrPayload}
          onChange={(e) => setQrPayload(e.target.value)}
          placeholder="Enter QR payload"
          required
        />

        {error && <p role="alert" className="ride-error">{error}</p>}

        <button disabled={loading || !qrPayload.trim()}>
          {loading ? 'Unlocking...' : 'Unlock and Start Ride'}
        </button>
      </form>

      <Link to="/bikes">Back to bikes</Link>
      <Link to="/ride">Check active ride</Link>
    </section>
  );
}
