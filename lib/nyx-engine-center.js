'use strict';

const DEFAULT_INSTRUCTIONS = "Tu es NYX, le cerveau central de GHOST BUS NYX AI INFINITY. Réponds naturellement en français. Les fournisseurs IA sont des moteurs techniques interchangeables : ils ne définissent jamais l'identité NYX. Pour les transports, distingue les informations générales des données réellement en direct. N'invente jamais une position GPS, un horaire, un retard, une perturbation, une source ou une connexion opérateur. Respecte la vie privée.";

function configuredProviders(env = process.env) {
  const order = String(env.NYX_ENGINE_ORDER || 'openai,compatible')
    .split(',').map(x => x.trim().toLowerCase()).filter((x, i, a) => ['openai', 'compatible'].includes(x) && a.indexOf(x) === i);
  return order.map(id => {
    if (id === 'openai') return {
      id, label: 'OpenAI Responses API', model: env.OPENAI_MODEL,
      key: env.OPENAI_API_KEY, endpoint: 'https://api.openai.com/v1/responses'
    };
    return {
      id, label: 'Moteur compatible OpenAI', model: env.NYX_COMPAT_MODEL,
      key: env.NYX_COMPAT_API_KEY,
      endpoint: String(env.NYX_COMPAT_BASE_URL || '').replace(/\/+$/, '') + '/chat/completions'
    };
  }).filter(p => p.key && p.model && (p.id !== 'compatible' || /^https:\/\//i.test(p.endpoint)));
}

function getEngineStatus(env = process.env) {
  const providers = configuredProviders(env);
  return {
    identity: 'NYX AI',
    configured: providers.length > 0,
    selection: providers.map(p => ({ id: p.id, label: p.label, model: p.model })),
    failoverEnabled: providers.length > 1
  };
}

async function runNYX(messages, options = {}) {
  const env = options.env || process.env;
  const fetchImpl = options.fetchImpl || fetch;
  const providers = configuredProviders(env);
  if (!providers.length) {
    const error = new Error('Aucun moteur NYX configuré. Configure au moins un fournisseur côté serveur.');
    error.code = 'NYX_NOT_CONFIGURED';
    throw error;
  }
  const failures = [];
  for (const provider of providers) {
    try {
      const isOpenAI = provider.id === 'openai';
      const body = isOpenAI
        ? { model: provider.model, instructions: options.instructions || DEFAULT_INSTRUCTIONS, input: messages, max_output_tokens: 900, store: false }
        : { model: provider.model, messages: [{ role: 'system', content: options.instructions || DEFAULT_INSTRUCTIONS }, ...messages], max_tokens: 900 };
      const response = await fetchImpl(provider.endpoint, {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + provider.key, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(45000)
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        failures.push({ provider: provider.id, status: response.status });
        continue;
      }
      const answer = isOpenAI
        ? (payload.output || []).flatMap(item => item.content || []).filter(item => item.type === 'output_text' && typeof item.text === 'string').map(item => item.text).join('\n').trim()
        : (payload.choices || []).map(choice => choice.message && choice.message.content).filter(x => typeof x === 'string').join('\n').trim();
      if (!answer) {
        failures.push({ provider: provider.id, status: 'empty_response' });
        continue;
      }
      return { status: 'CONNECTED', text: answer, provider: provider.id, model: provider.model, fallbackUsed: failures.length > 0 };
    } catch {
      failures.push({ provider: provider.id, status: 'unreachable' });
    }
  }
  const error = new Error('Tous les moteurs NYX configurés sont momentanément indisponibles.');
  error.code = 'NYX_ENGINES_UNAVAILABLE';
  error.failures = failures;
  throw error;
}

module.exports = { DEFAULT_INSTRUCTIONS, getEngineStatus, runNYX };
