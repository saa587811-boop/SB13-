'use strict';

const { getSupabaseAdmin } = require('./supabase-store');

function buildConversationTitle(value) {
  const text = typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim() : '';
  return (text || 'Nouvelle conversation').slice(0, 80);
}

function normalizeLimit(value, fallback = 30, max = 100) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, max) : fallback;
}

function databaseError(message) {
  return Object.assign(new Error(message), { status: 503 });
}

async function createConversation(userId, firstMessage) {
  const { data, error } = await getSupabaseAdmin()
    .from('nyx_conversations')
    .insert({ user_id: userId, title: buildConversationTitle(firstMessage) })
    .select('id,title,created_at,updated_at')
    .single();
  if (error || !data) throw databaseError('Impossible de créer la conversation NYX dans Supabase.');
  return data;
}

async function listConversations(userId, requestedLimit) {
  const limit = normalizeLimit(requestedLimit, 30, 50);
  const { data, error } = await getSupabaseAdmin()
    .from('nyx_conversations')
    .select('id,title,created_at,updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(limit);
  if (error) throw databaseError('Impossible de charger les conversations NYX.');
  return data || [];
}

async function getConversationMessages(userId, conversationId, requestedLimit = 40) {
  const db = getSupabaseAdmin();
  const owner = await db.from('nyx_conversations')
    .select('id')
    .eq('id', conversationId)
    .eq('user_id', userId)
    .maybeSingle();
  if (owner.error) throw databaseError('Impossible de vérifier la conversation NYX.');
  if (!owner.data) throw Object.assign(new Error('Conversation introuvable.'), { status: 404 });

  const limit = normalizeLimit(requestedLimit, 40, 100);
  const { data, error } = await db.from('nyx_messages')
    .select('id,role,content,created_at')
    .eq('conversation_id', conversationId)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw databaseError('Impossible de charger la mémoire de cette conversation.');
  return (data || []).reverse();
}

async function addConversationMessage(userId, conversationId, role, content) {
  if (!['user', 'assistant'].includes(role) || typeof content !== 'string' || !content.trim() || content.length > 12000) {
    throw Object.assign(new Error('Message de mémoire invalide.'), { status: 400 });
  }
  const { data, error } = await getSupabaseAdmin().from('nyx_messages')
    .insert({ user_id: userId, conversation_id: conversationId, role, content: content.trim() })
    .select('id,role,content,created_at')
    .single();
  if (error || !data) throw databaseError('Impossible d’enregistrer le message dans la mémoire NYX.');

  const patch = { updated_at: new Date().toISOString() };
  if (role === 'user') {
    const { data: current } = await getSupabaseAdmin().from('nyx_conversations')
      .select('title').eq('id', conversationId).eq('user_id', userId).maybeSingle();
    if (current && current.title === 'Nouvelle conversation') patch.title = buildConversationTitle(content);
  }
  const updated = await getSupabaseAdmin().from('nyx_conversations')
    .update(patch).eq('id', conversationId).eq('user_id', userId);
  if (updated.error) throw databaseError('Le message est enregistré, mais la date de conversation n’a pas pu être actualisée.');
  return data;
}

module.exports = { buildConversationTitle, normalizeLimit, createConversation, listConversations, getConversationMessages, addConversationMessage };
