'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { analyzeSnapshots, classifyPunctuality } = require('../ghost-bus-engine');

const base = Date.parse('2026-12-24T10:00:00Z');
function snapshot(offset, arrivals = [], vehicles = [], extra = {}) {
  return { sourceId: 'demo-feed', capturedAt: base + offset, arrivals, vehicles, ...extra };
}
function arrival(expectedOffset, extra = {}) {
  return { tripId: 'trip-42', stopId: 'stop-7', routeId: 'B12', expectedAt: base + expectedOffset, ...extra };
}

test('flags a disappearing near-term arrival as suspected, never confirmed', () => {
  const result = analyzeSnapshots(
    snapshot(0, [arrival(180000)]),
    snapshot(30000),
    { now: base + 30000 }
  );
  assert.equal(result.ok, true);
  assert.equal(result.alerts[0].type, 'GHOST_SUSPECTED');
  assert.equal(result.alerts[0].confirmed, false);
});

test('detects a large ETA jump for the same trip and stop', () => {
  const result = analyzeSnapshots(
    snapshot(0, [arrival(180000)]),
    snapshot(30000, [arrival(600000)]),
    { now: base + 30000 }
  );
  assert.equal(result.alerts[0].type, 'TIME_JUMP');
  assert.equal(result.alerts[0].jumpMinutes, 7);
});

test('reports GPS loss separately from a ghost bus', () => {
  const result = analyzeSnapshots(
    snapshot(0, [], [{ id: 'vehicle-9', routeId: 'B12', observedAt: base }]),
    snapshot(30000),
    { now: base + 30000 }
  );
  assert.equal(result.alerts[0].type, 'GPS_SIGNAL_LOST');
});

test('does not infer no-show from an incomplete feed', () => {
  const result = analyzeSnapshots(
    snapshot(0),
    snapshot(300000, [], [], { complete: false, scheduledDepartures: [
      { tripId: 'trip-42', stopId: 'stop-7', departureAt: base }
    ] }),
    { now: base + 300000, maxSnapshotAgeMs: 600000 }
  );
  assert.equal(result.ok, true);
  assert.equal(result.alerts.some(x => x.type === 'NO_SHOW_CANDIDATE'), false);
});

test('marks a possible no-show only when the feed declares completeness', () => {
  const result = analyzeSnapshots(
    snapshot(0),
    snapshot(300000, [], [], { complete: true, scheduledDepartures: [
      { tripId: 'trip-42', stopId: 'stop-7', routeId: 'B12', departureAt: base }
    ] }),
    { now: base + 300000, maxSnapshotAgeMs: 600000 }
  );
  assert.equal(result.ok, true);
  assert.equal(result.alerts[0].type, 'NO_SHOW_CANDIDATE');
  assert.equal(result.alerts[0].confirmed, false);
});

test('rejects stale, out-of-order and mismatched-source snapshots', () => {
  assert.equal(analyzeSnapshots(snapshot(0), snapshot(1000), { now: base + 500000 }).error, 'STALE_SNAPSHOT');
  assert.equal(analyzeSnapshots(snapshot(1000), snapshot(0), { now: base + 1000 }).error, 'INVALID_SNAPSHOT_ORDER');
  assert.equal(analyzeSnapshots(snapshot(0), { ...snapshot(1000), sourceId: 'other' }, { now: base + 1000 }).error, 'SOURCE_MISMATCH');
});

test('classifies early, delayed and on-time arrivals', () => {
  assert.equal(classifyPunctuality(base, base - 180000).status, 'EARLY');
  assert.equal(classifyPunctuality(base, base + 420000).status, 'DELAYED');
  assert.equal(classifyPunctuality(base, base + 30000).status, 'ON_TIME');
});
