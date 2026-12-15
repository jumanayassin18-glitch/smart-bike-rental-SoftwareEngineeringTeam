/**
 * Illustrative project estimates, NOT measurements or values supplied by the API.
 * 0.15 kg CO2/km assumes replacing a hypothetical car trip with this bike trip.
 * 30 kcal/km assumes cycling at ~15 km/h and ~450 kcal/hour; personal burn varies.
 * Replace these teaching assumptions only with team-approved, cited factors.
 */
export const CO2_KG_PER_KM = 0.15;
export const CYCLING_KCAL_PER_KM = 30;

const EARTH_RADIUS_KM = 6371.0088;
const MIN_SEGMENT_KM = 0.015; // ignore <15 m GPS jitter
const MAX_SEGMENT_SECONDS = 120; // gaps invalidate a full-route estimate
const MAX_CYCLING_KMH = 50; // reject implausible bike/device jumps
const MAX_DISTANCE_KM = 10000;

export function getCoordinates(position) {
  if (position?.lat === undefined || position?.lat === null ||
      position?.lng === undefined || position?.lng === null) return null;
  const lat = Number(position.lat);
  const lng = Number(position.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
}

export function haversineKm(a, b) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function emptyTrack() {
  return { last: null, distanceKm: 0, segmentCount: 0, gaps: 0 };
}

/** Append a NEW backend bike-device GPS update, never a repeated poll. */
export function appendGpsSample(previous, location, rideStartTime) {
  const track = previous || emptyTrack();
  const coords = getCoordinates(location);
  const time = Date.parse(location?.location_updated_at);
  const start = Date.parse(rideStartTime);
  // Without a reliable device timestamp, do not derive travel distance.
  if (!coords || !Number.isFinite(time) || !Number.isFinite(start) || time < start || time > Date.now() + 60_000) return track;
  const next = { ...coords, time };
  if (!track.last) return { ...track, last: next };
  if (time <= track.last.time) return track;
  const elapsed = (time - track.last.time) / 1000;
  const km = haversineKm(track.last, next);
  if (elapsed > MAX_SEGMENT_SECONDS) return { ...track, last: next, gaps: track.gaps + 1 };
  if (km < MIN_SEGMENT_KM) return { ...track, last: next };
  if ((km / elapsed) * 3600 > MAX_CYCLING_KMH) return { ...track, last: next, gaps: track.gaps + 1 };
  const distanceKm = track.distanceKm + km;
  if (distanceKm > MAX_DISTANCE_KM) return track;
  return { ...track, last: next, distanceKm, segmentCount: track.segmentCount + 1 };
}

export function estimateRideImpact(distanceKm) {
  if (distanceKm === null || distanceKm === undefined || distanceKm === '') return null;
  const km = Number(distanceKm);
  if (!Number.isFinite(km) || km < 0) return null;
  return {
    co2SavedKg: km * CO2_KG_PER_KM,
    caloriesKcal: km * CYCLING_KCAL_PER_KM,
  };
}

export function loadTrack(key) {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (!parsed || !Number.isFinite(parsed.distanceKm) || parsed.distanceKm < 0 ||
        !Number.isSafeInteger(parsed.segmentCount) || parsed.segmentCount < 0 ||
        !Number.isSafeInteger(parsed.gaps) || parsed.gaps < 0 ||
        (parsed.last && (!getCoordinates(parsed.last) || !Number.isFinite(parsed.last.time)))) return emptyTrack();
    return parsed;
  } catch { return emptyTrack(); }
}
