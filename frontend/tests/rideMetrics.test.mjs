import test from 'node:test';
import assert from 'node:assert/strict';
import { appendGpsSample, emptyTrack, estimateRideImpact, haversineKm } from '../src/components/ride/rideMetrics.js';

const start = '2026-12-15T09:59:00Z';
const position = (lat, lng, location_updated_at) => ({lat, lng, location_updated_at});

test('Haversine is zero for identical points and positive for movement', () => {
  assert.equal(haversineKm({lat: 30, lng: 31}, {lat: 30, lng: 31}), 0);
  assert.ok(haversineKm({lat: 30, lng: 31}, {lat: 30, lng: 31.01}) > 0.9);
});

test('GPS adds only new plausible positions and ignores repeated polls', () => {
  const a = position(30, 31, '2026-12-15T10:00:00Z');
  const b = position(30, 31.001, '2026-12-15T10:01:00Z');
  let track = appendGpsSample(emptyTrack(), a, start);
  assert.equal(track.segmentCount, 0);
  track = appendGpsSample(track, b, start);
  assert.equal(track.segmentCount, 1);
  const km = track.distanceKm;
  track = appendGpsSample(track, b, start);
  assert.equal(track.distanceKm, km);
  assert.equal(track.segmentCount, 1);
});

test('GPS records gaps and excludes unreliable jump segments', () => {
  let track = appendGpsSample(emptyTrack(), position(30, 31, '2026-12-15T10:00:00Z'), start);
  track = appendGpsSample(track, position(30, 31.1, '2026-12-15T10:00:05Z'), start);
  assert.equal(track.gaps, 1);
  assert.equal(track.distanceKm, 0);
  track = appendGpsSample(track, position(30, 31.101, '2026-12-15T10:10:00Z'), start);
  assert.equal(track.gaps, 2);
});

test('Illustrative impact only for known nonnegative distance', () => {
  assert.deepEqual(estimateRideImpact(2.5), {co2SavedKg: 0.375, caloriesKcal: 75});
  assert.equal(estimateRideImpact(null), null);
  assert.equal(estimateRideImpact(-1), null);
});
