

import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import api from '../api/client';
import './RideFlow.css';

export default function Unlock() {
  const { bikeId } = useParams();
  const navigate = useNavigate();

  const [qrPayload, setQrPayload] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [scanSuccess, setScanSuccess] = useState(false);

  const submitting = useRef(false);

  useEffect(() => {
    if (!showScanner) return;

    let active = true;
    let cleared = false;

    const scanner = new Html5QrcodeScanner(
      'bike-qr-reader',
      {
        fps: 10,
        qrbox: {
          width: 220,
          height: 220
        }
      },
      false
    );

    function stopScanner() {
      if (cleared) return;

      cleared = true;

      scanner.clear().catch((err) => {
        console.warn('Scanner cleanup:', err);
      });
    }

    try {
      scanner.render(
        (decodedText) => {
          if (!active) return;

          active = false;

          setQrPayload(decodedText);
          setScanSuccess(true);
          setError('');
          setShowScanner(false);

          stopScanner();
        },
        () => {
          // Ignore unsuccessful individual scan frames.
        }
      );
    } catch {
      setError(
        'Unable to start the QR scanner. Enter the payload manually.'
      );
    }

    return () => {
      active = false;
      stopScanner();
    };
  }, [showScanner]);

  async function handleUnlock(e) {
    e.preventDefault();

    if (submitting.current) return;

    setError('');

    const payload = qrPayload.trim();

    if (!payload) {
      setError('Please scan or enter a valid QR payload.');
      return;
    }

    if (!bikeId) {
      setError('No bike has been selected.');
      return;
    }

    if (!navigator.onLine) {
      setError(
        'You are offline. Reconnect before unlocking the bike.'
      );
      return;
    }

    submitting.current = true;
    setLoading(true);
    setShowScanner(false);

    try {
      await api.post(`/bikes/${bikeId}/unlock`, {
        qr_payload: payload
      });

      navigate('/ride', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to unlock the bike. Check your active ride before retrying.'
      );
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  function toggleScanner() {
    setError('');
    setScanSuccess(false);

    if (!showScanner && !window.isSecureContext) {
      setError(
        'Camera scanning requires HTTPS or localhost. Use manual entry instead.'
      );
      return;
    }

    setShowScanner((previous) => !previous);
  }

  return (
    <section className="ride-flow">
      <h1>Unlock Bike #{bikeId}</h1>

      <p>
        Scan the QR code on your selected bike or enter
        its QR payload manually.
      </p>

      <button
        type="button"
        onClick={toggleScanner}
        disabled={loading}
      >
        {showScanner
          ? 'Close QR Scanner'
          : 'Scan QR Code'}
      </button>

      {showScanner && (
        <div
          id="bike-qr-reader"
          style={{
            width: '100%',
            maxWidth: '400px',
            margin: '16px auto'
          }}
        />
      )}

      {scanSuccess && (
        <p role="status" style={{ color: 'green' }}>
          QR code scanned successfully.
          Confirm below to unlock the bike.
        </p>
      )}

      <form onSubmit={handleUnlock}>
        <label htmlFor="qrPayload">
          QR payload
        </label>

        <input
          id="qrPayload"
          value={qrPayload}
          onChange={(e) => {
            setQrPayload(e.target.value);
            setScanSuccess(false);
            setError('');
          }}
          placeholder="Scan or enter QR payload"
          disabled={loading}
          required
        />

        {error && (
          <p role="alert" className="ride-error">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={
            loading ||
            showScanner ||
            !qrPayload.trim()
          }
        >
          {loading
            ? 'Unlocking...'
            : 'Unlock and Start Ride'}
        </button>
      </form>

      <p>
        <Link to="/bikes">Back to bikes</Link>
      </p>

      <p>
        <Link to="/ride">Check active ride</Link>
      </p>
    </section>
  );
}
