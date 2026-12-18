import test from 'node:test';
import assert from 'node:assert/strict';

const base = 'http://localhost:3000';

async function call(path, options = {}) {
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const body = await response.json();
  return { response, body };
}

test('dashboard and inventory API return live state', async () => {
  const dashboard = await call('/api/dashboard');
  assert.equal(dashboard.response.status, 200);
  assert.ok(dashboard.body.totalRequests >= 5);
  assert.ok(dashboard.body.availableResources >= 0);

  const inventory = await call('/api/inventory');
  assert.equal(inventory.response.status, 200);
  assert.ok(inventory.body.length >= 5);
});

test('request CRUD validates duplicate IDs and missing records', async () => {
  const id = `TEST-${Date.now()}`;
  const payload = { id, area: 'Test District', location: 'Test Sector', resource: 'Water', quantity: 25, priority: 55, notes: 'API smoke test' };

  const created = await call('/api/requests', { method: 'POST', body: JSON.stringify(payload) });
  assert.equal(created.response.status, 201);

  const duplicate = await call('/api/requests', { method: 'POST', body: JSON.stringify(payload) });
  assert.equal(duplicate.response.status, 409);

  const updated = await call(`/api/requests/${id}`, { method: 'PUT', body: JSON.stringify({ ...payload, quantity: 30, priority: 60 }) });
  assert.equal(updated.response.status, 200);

  const found = await call(`/api/requests/search/${id}`);
  assert.equal(found.response.status, 200);
  assert.equal(found.body.found, true);

  const missing = await call('/api/requests/search/REQ-NOT-FOUND');
  assert.equal(missing.body.found, false);

  const deleted = await call(`/api/requests/${id}`, { method: 'DELETE' });
  assert.equal(deleted.response.status, 200);
  const deletedSearch = await call(`/api/requests/search/${id}`);
  assert.equal(deletedSearch.body.found, false);
});

test('allocation and priority APIs operate on real state', async () => {
  const priority = await call('/api/priority');
  assert.equal(priority.response.status, 200);
  assert.ok(Array.isArray(priority.body));

  const processed = await call('/api/process-next', { method: 'POST' });
  assert.equal(processed.response.status, 200);
  assert.equal(typeof processed.body.processed, 'boolean');

  const history = await call('/api/allocations');
  assert.equal(history.response.status, 200);
  assert.ok(Array.isArray(history.body));
});

test('analysis endpoint returns measured results for supported sizes', async () => {
  const result = await call('/api/analysis/run', { method: 'POST', body: JSON.stringify({ size: 1000 }) });
  assert.equal(result.response.status, 200);
  assert.equal(result.body.size, 1000);
  assert.equal(result.body.results.length, 4);
  for (const algorithm of result.body.results) {
    assert.equal(typeof algorithm.timeMs, 'number');
    assert.ok(algorithm.timeMs >= 0);
  }
});
