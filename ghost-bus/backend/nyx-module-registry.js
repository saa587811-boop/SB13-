'use strict';

const { getSupabaseAdmin } = require('./supabase-store');

const FIELDS = ['planned', 'developed', 'connected', 'tested'];

async function listNYXModules() {
  const { data, error } = await getSupabaseAdmin()
    .from('nyx_module_registry')
    .select('module_code,name,domain,description,planned,developed,connected,tested,evidence,updated_at')
    .order('module_code', { ascending: true })
    .limit(500);
  if (error) {
    const unavailable = new Error('Registre NYX indisponible : vérifie la migration Supabase.');
    unavailable.status = 503;
    throw unavailable;
  }
  return data || [];
}

async function updateNYXModule(moduleCode, patch, userId) {
  if (typeof moduleCode !== 'string' || !/^[A-Z0-9][A-Z0-9-]{1,63}$/.test(moduleCode)) {
    throw Object.assign(new Error('Identifiant de module invalide.'), { status: 400 });
  }
  const updates = {};
  for (const field of FIELDS) {
    if (Object.prototype.hasOwnProperty.call(patch, field)) {
      if (typeof patch[field] !== 'boolean') {
        throw Object.assign(new Error('Chaque statut doit être vrai ou faux.'), { status: 400 });
      }
      updates[field] = patch[field];
    }
  }
  if (!Object.keys(updates).length) {
    throw Object.assign(new Error('Aucun statut à mettre à jour.'), { status: 400 });
  }
  const db = getSupabaseAdmin();
  const currentResult = await db.from('nyx_module_registry')
    .select('planned,developed,connected,tested')
    .eq('module_code', moduleCode)
    .single();
  if (currentResult.error || !currentResult.data) {
    throw Object.assign(new Error('Module introuvable dans le registre.'), { status: 404 });
  }
  const next = { ...currentResult.data, ...updates };
  if ((!next.planned && next.developed) || (!next.developed && next.connected) || (!next.connected && next.tested)) {
    throw Object.assign(new Error('Progression invalide : respecte l’ordre Prévu → Développé → Connecté → Testé.'), { status: 400 });
  }
  const { data, error } = await db.from('nyx_module_registry')
    .update({ ...updates, updated_by: userId, updated_at: new Date().toISOString() })
    .eq('module_code', moduleCode)
    .select('module_code,name,domain,planned,developed,connected,tested,evidence,updated_at')
    .single();
  if (error) {
    const unavailable = new Error('Impossible de mettre à jour le registre NYX.');
    unavailable.status = 503;
    throw unavailable;
  }
  return data;
}

module.exports = { listNYXModules, updateNYXModule };
