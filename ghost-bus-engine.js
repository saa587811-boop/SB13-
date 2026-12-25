'use strict';

/**
 * SB13 Ghost Bus: deterministic anomaly analysis for two consecutive,
 * timestamped transport-feed snapshots. Missing data is never treated as
 * proof that a vehicle did not run.
 */
function epochMs(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value < 1e12 ? value * 1000 : value;
  if (typeof value === 'string' && value.trim()) {
    const n = Number(value);
    if (Number.isFinite(n)) return n < 1e12 ? n * 1000 : n;
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function idOf(item, camel, snake) {
  return String(item?.[camel] ?? item?.[snake] ?? '').trim();
}

function arrivalKey(item) {
  const trip = idOf(item, 'tripId', 'trip_id');
  const stop = idOf(item, 'stopId', 'stop_id');
  return trip && stop ? trip + '::' + stop : '';
}

function indexBy(items, keyFn) {
  const result = new Map();
  for (const item of items) {
    const key = keyFn(item);
    if (key) result.set(key, item);
  }
  return result;
}

function analyzeSnapshots(previous, current, options = {}) {
  const now = epochMs(options.now) ?? Date.now();
  const maxSnapshotAgeMs = options.maxSnapshotAgeMs ?? 120000;
  const disappearanceWindowMs = options.disappearanceWindowMs ?? 240000;
  const lateGraceMs = options.lateGraceMs ?? 120000;
  const jumpThresholdMs = options.jumpThresholdMs ?? 360000;

  if (!previous || !current || !Array.isArray(previous.arrivals) || !Array.isArray(current.arrivals) ||
      !Array.isArray(previous.vehicles) || !Array.isArray(current.vehicles)) {
    return { ok: false, error: 'INVALID_SNAPSHOT', alerts: [] };
  }

  const previousAt = epochMs(previous.capturedAt);
  const currentAt = epochMs(current.capturedAt);
  if (!previousAt || !currentAt || currentAt <= previousAt) {
    return { ok: false, error: 'INVALID_SNAPSHOT_ORDER', alerts: [] };
  }
  if (now - previousAt > maxSnapshotAgeMs || now - currentAt > maxSnapshotAgeMs) {
    return { ok: false, error: 'STALE_SNAPSHOT', alerts: [] };
  }
  if (previous.sourceId && current.sourceId && previous.sourceId !== current.sourceId) {
    return { ok: false, error: 'SOURCE_MISMATCH', alerts: [] };
  }

  const currentArrivals = indexBy(current.arrivals, arrivalKey);
  const previousVehicles = indexBy(previous.vehicles, v => idOf(v, 'vehicleId', 'vehicle_id') || idOf(v, 'id', 'id'));
  const currentVehicles = indexBy(current.vehicles, v => idOf(v, 'vehicleId', 'vehicle_id') || idOf(v, 'id', 'id'));
  const alerts = [];

  for (const oldArrival of previous.arrivals) {
    const key = arrivalKey(oldArrival);
    if (!key) continue;
    const oldEta = epochMs(oldArrival.expectedAt ?? oldArrival.expected_at ?? oldArrival.expectedTime);
    if (!oldEta) continue;
    const next = currentArrivals.get(key);

    if (!next) {
      const remaining = oldEta - previousAt;
      if (remaining >= -lateGraceMs && remaining <= disappearanceWindowMs) {
        alerts.push({
          type: 'GHOST_SUSPECTED',
          severity: 'warning',
          confidence: 0.55,
          tripId: idOf(oldArrival, 'tripId', 'trip_id'),
          stopId: idOf(oldArrival, 'stopId', 'stop_id'),
          routeId: idOf(oldArrival, 'routeId', 'route_id'),
          message: 'Une arrivée proche a disparu du flux suivant. Absence à confirmer.',
          confirmed: false
        });
      }
      continue;
    }

    const newEta = epochMs(next.expectedAt ?? next.expected_at ?? next.expectedTime);
    if (newEta && newEta - oldEta >= jumpThresholdMs) {
      alerts.push({
        type: 'TIME_JUMP',
        severity: 'warning',
        confidence: 0.8,
        tripId: idOf(oldArrival, 'tripId', 'trip_id'),
        stopId: idOf(oldArrival, 'stopId', 'stop_id'),
        routeId: idOf(oldArrival, 'routeId', 'route_id'),
        jumpMinutes: Math.round((newEta - oldEta) / 60000),
        message: 'L’heure estimée a fortement reculé entre deux relevés.',
        confirmed: false
      });
    }
  }

  for (const [vehicleId, oldVehicle] of previousVehicles) {
    if (currentVehicles.has(vehicleId)) continue;
    const lastSeen = epochMs(oldVehicle.observedAt ?? oldVehicle.observed_at ?? previous.capturedAt);
    if (lastSeen && currentAt - lastSeen <= maxSnapshotAgeMs) {
      alerts.push({
        type: 'GPS_SIGNAL_LOST',
        severity: 'info',
        confidence: 0.45,
        vehicleId,
        routeId: idOf(oldVehicle, 'routeId', 'route_id'),
        message: 'Le véhicule n’est plus présent dans le flux GPS. Cela ne prouve pas une course supprimée.',
        confirmed: false
      });
    }
  }

  if (current.complete === true) {
    for (const scheduled of current.scheduledDepartures || []) {
      const tripId = idOf(scheduled, 'tripId', 'trip_id');
      const stopId = idOf(scheduled, 'stopId', 'stop_id');
      const departureAt = epochMs(scheduled.departureAt ?? scheduled.departure_at);
      if (!tripId || !stopId || !departureAt || currentAt < departureAt + lateGraceMs) continue;
      const key = tripId + '::' + stopId;
      const hasArrival = currentArrivals.has(key);
      const hasVehicle = [...currentVehicles.values()].some(v => idOf(v, 'tripId', 'trip_id') === tripId);
      if (!hasArrival && !hasVehicle) {
        alerts.push({
          type: 'NO_SHOW_CANDIDATE',
          severity: 'warning',
          confidence: 0.6,
          tripId,
          stopId,
          routeId: idOf(scheduled, 'routeId', 'route_id'),
          message: 'Départ théorique dépassé sans véhicule ni arrivée dans un flux déclaré complet.',
          confirmed: false
        });
      }
    }
  }

  return { ok: true, sourceId: current.sourceId || previous.sourceId || null, comparedAt: currentAt, alerts };
}

function classifyPunctuality(scheduledAt, expectedAt) {
  const scheduled = epochMs(scheduledAt);
  const expected = epochMs(expectedAt);
  if (!scheduled || !expected) return { status: 'UNKNOWN', deltaMinutes: null };
  const deltaMinutes = Math.round((expected - scheduled) / 60000);
  if (deltaMinutes <= -2) return { status: 'EARLY', deltaMinutes };
  if (deltaMinutes >= 2) return { status: 'DELAYED', deltaMinutes };
  return { status: 'ON_TIME', deltaMinutes };
}

const api = { epochMs, analyzeSnapshots, classifyPunctuality };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
if (typeof globalThis !== 'undefined') globalThis.SB13GhostBusEngine = api;
