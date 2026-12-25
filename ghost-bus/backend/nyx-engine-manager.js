'use strict';

// NYX remains the product identity. Providers are interchangeable execution engines.
// Configure keys only as server-side Render environment variables.
const DEFAULT_INSTRUCTIONS = [
  'Tu es NYX AI, l’assistante de GHOST BUS NYX AI.',
  'Réponds naturellement en français lorsque l’utilisateur écrit en français.',
  'NYX est l’identité de l’assistante ; les fournisseurs sont des moteurs techniques.',
  'N’invente jamais les horaires, positions, retards ou perturbations des transports en direct.',
  'Distingue les fonctions disponibles, les démonstrations et les intégrations absentes.',
  'Si une information temps réel ne vient pas d’une source fiable connectée, dis-le clairement.'
].join(' ');

function configuredEngines(env = process.env) {
  const requested = (env.NYX_ENGINE_ORDER || 'openai,anthropic,google')
    .split(',').map(value => value.trim().toLowerCase()).filter(Boolean);
  const configs = {
    openai: { key: env.OPENAI_API_KEY, model: env.OPENAI_MODEL },
    anthropic: { key: env.ANTHROPIC_API_KEY, model: env.ANTHROPIC_MODEL },
    google: { key: env.GOOGLE_AI_API_KEY, model: env.GOOGLE_AI_MODEL }
  };
  return requested.filter((name, index) =>
    Object.prototype.hasOwnProperty.call(configs, name) &&
    configs[name].key && configs[name].model &&
    requested.indexOf(name) === index
  ).map(name => ({ name, ...configs[name] }));
}

function buildRequest(engine, messages, signal) {
  if (engine.name === 'openai') {
    return fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + engine.key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: engine.model, store: false, instructions: DEFAULT_INSTRUCTIONS,
        input: messages.map(message => ({
          role: message.role,
          content: [{ type: 'input_text', text: message.content }]
        }))
      }),
      signal
    });
  }
  if (engine.name === 'anthropic') {
    return fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': engine.key, 'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: engine.model, max_tokens: 1200, system: DEFAULT_INSTRUCTIONS,
        messages: messages.map(message => ({ role: message.role, content: message.content }))
      }),
      signal
    });
  }
  const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' +
    encodeURIComponent(engine.model) + ':generateContent?key=' + encodeURIComponent(engine.key);
  return fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: DEFAULT_INSTRUCTIONS }] },
      contents: messages.map(message => ({
        role: message.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: message.content }]
      }))
    }),
    signal
  });
}

function extractText(engineName, data) {
  if (engineName === 'openai') {
    if (typeof data.output_text === 'string') return data.output_text.trim();
    return (data.output || []).flatMap(item => item.content || [])
      .filter(part => part.type === 'output_text' && typeof part.text === 'string')
      .map(part => part.text).join('\n').trim();
  }
  if (engineName === 'anthropic') {
    return (data.content || []).filter(part => part.type === 'text' && typeof part.text === 'string')
      .map(part => part.text).join('\n').trim();
  }
  return (data.candidates || []).flatMap(candidate => candidate.content?.parts || [])
    .filter(part => typeof part.text === 'string').map(part => part.text).join('\n').trim();
}

async function runEngine(engine, messages, timeoutMs = 45000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await buildRequest(engine, messages, controller.signal);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error('Moteur ' + engine.name + ' indisponible (' + response.status + ').');
      error.status = response.status;
      error.retryable = response.status === 429 || response.status >= 500;
      throw error;
    }
    const text = extractText(engine.name, data);
    if (!text) {
      const error = new Error('Réponse vide du moteur ' + engine.name + '.');
      error.retryable = true;
      throw error;
    }
    return { text, engine: engine.name, model: engine.model };
  } catch (error) {
    if (error && error.name === 'AbortError') {
      const timeoutError = new Error('Délai dépassé pour le moteur ' + engine.name + '.');
      timeoutError.status = 504;
      timeoutError.retryable = true;
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

async function generate(messages, env = process.env) {
  const engines = configuredEngines(env);
  if (!engines.length) {
    const error = new Error('Aucun moteur NYX configuré. Ajoute au moins une paire clé/modèle dans Render.');
    error.status = 503;
    throw error;
  }
  const failures = [];
  for (const engine of engines) {
    try {
      return await runEngine(engine, messages);
    } catch (error) {
      failures.push({ engine: engine.name, message: error.message });
      // Each provider has its own credentials, model and API contract.
      // Continue to the next configured provider even after a provider-specific 4xx error.
    }
  }
  const error = new Error('Tous les moteurs NYX configurés sont momentanément indisponibles.');
  error.status = 503;
  error.failures = failures;
  throw error;
}

module.exports = { configuredEngines, generate };
