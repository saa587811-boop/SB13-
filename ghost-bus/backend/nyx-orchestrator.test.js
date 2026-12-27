'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { planRequest, listModules } = require('./nyx-orchestrator');

test('routes transport requests to Ghost Bus Transports', () => {
  const plan = planRequest('Le bus est-il en retard ?');
  assert.equal(plan.selected_module.id, 'transport');
  assert.equal(plan.requires_live_source, true);
});

test('routes research requests to Deep Search without claiming it is live', () => {
  const plan = planRequest('Peux-tu vérifier cette information et les sources ?');
  assert.equal(plan.selected_module.id, 'deep_search');
  assert.equal(plan.selected_module.status, 'planned');
});

test('requires confirmation for external side-effect verbs', () => {
  const plan = planRequest('Appeler le restaurant et commander une table');
  assert.equal(plan.requires_confirmation, true);
  assert.equal(plan.execution, 'plan_only');
});

test('rejects empty or oversized requests', () => {
  assert.throws(() => planRequest(''), { status: 400 });
  assert.throws(() => planRequest('x'.repeat(2001)), { status: 400 });
});

test('module catalogue has unique identifiers and explicit statuses', () => {
  const modules = listModules();
  assert.equal(new Set(modules.map(module => module.id)).size, modules.length);
  assert.ok(modules.every(module => ['planned', 'in_development'].includes(module.status)));
});
