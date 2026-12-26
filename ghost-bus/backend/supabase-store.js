'use strict';

const { createClient } = require('@supabase/supabase-js');

let client;
function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw Object.assign(new Error('SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY doivent être configurées.'), { status: 503 });
  }
  if (!client) {
    client = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { headers: { 'X-Client-Info': 'ghost-bus-nyx-ai-backend' } }
    });
  }
  return client;
}

async function createGhostReport(report) {
  const { data, error } = await getSupabaseAdmin()
    .from('ghost_bus_reports')
    .insert(report)
    .select('id, line, vehicle_id, stop_name, occurred_at, reason, details, status, created_at')
    .single();
  if (error) {
    const unavailable = new Error('Impossible d’enregistrer le signalement dans Supabase.');
    unavailable.status = 503;
    throw unavailable;
  }
  return data;
}

async function ghostReportBelongsToUser(reportId, userId) {
  const { data, error } = await getSupabaseAdmin()
    .from('ghost_bus_reports')
    .select('id')
    .eq('id', reportId)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) {
    const unavailable = new Error('Impossible de vérifier le propriétaire du signalement.');
    unavailable.status = 503;
    throw unavailable;
  }
  return Boolean(data);
}

async function createGhostObservation(observation) {
  const { data, error } = await getSupabaseAdmin()
    .from('ghost_bus_observations')
    .insert(observation)
    .select('id, report_id, transport_mode, network, operator, city, region, line, vehicle_id, trip_id, stop_id, observed_at, latitude, longitude, accuracy_m, scheduled_at, announced_at, delay_seconds, observation_status, source, created_at')
    .single();
  if (error) {
    const unavailable = new Error('Impossible d’enregistrer l’observation GPS dans Supabase.');
    unavailable.status = 503;
    throw unavailable;
  }
  return data;
}

module.exports = { getSupabaseAdmin, createGhostReport, ghostReportBelongsToUser, createGhostObservation };
