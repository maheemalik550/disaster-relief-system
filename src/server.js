import express from 'express';
import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { MaxHeap, mergeSort, binarySearch, hashIndex } from './algorithms.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const db = new Database(path.join(__dirname, '..', 'data', 'relief.db'));

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

db.exec(`
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    available INTEGER NOT NULL CHECK(available >= 0),
    allocated INTEGER NOT NULL DEFAULT 0,
    unit TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS requests (
    id TEXT PRIMARY KEY,
    area TEXT NOT NULL,
    location TEXT NOT NULL,
    resource TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    priority INTEGER NOT NULL CHECK(priority BETWEEN 1 AND 100),
    status TEXT NOT NULL DEFAULT 'Pending',
    allocated_quantity INTEGER NOT NULL DEFAULT 0,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS allocations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id TEXT NOT NULL,
    area TEXT NOT NULL,
    resource TEXT NOT NULL,
    requested_quantity INTEGER NOT NULL,
    allocated_quantity INTEGER NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (request_id) REFERENCES requests(id)
  );
`);

const inventoryCount = db.prepare('SELECT COUNT(*) AS count FROM inventory').get().count;
if (inventoryCount === 0) {
  const insert = db.prepare('INSERT INTO inventory (name, available, allocated, unit) VALUES (?, ?, ?, ?)');
  insert.run('Food', 1250, 750, 'kg');
  insert.run('Water', 2800, 1200, 'litres');
  insert.run('Medicine', 600, 240, 'kits');
  insert.run('Blankets', 900, 350, 'units');
  insert.run('Shelter Kits', 320, 80, 'kits');
}

const requestCount = db.prepare('SELECT COUNT(*) AS count FROM requests').get().count;
if (requestCount === 0) {
  const insert = db.prepare(`INSERT INTO requests
    (id, area, location, resource, quantity, priority, status, allocated_quantity, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const seed = [
    ['REQ-1001', 'North District', 'Sector 7', 'Medicine', 120, 100, 'Pending', 0, 'Critical medical shortage'],
    ['REQ-1002', 'Riverbank Colony', 'Block C', 'Water', 600, 95, 'Pending', 0, 'Contaminated local supply'],
    ['REQ-1003', 'Old Town', 'Central Market', 'Food', 350, 88, 'Pending', 0, 'Family shelters require immediate food'],
    ['REQ-1004', 'Hill View', 'Upper Road', 'Blankets', 180, 76, 'Pending', 0, 'Cold weather conditions'],
    ['REQ-1005', 'East Ward', 'School Complex', 'Shelter Kits', 90, 82, 'Pending', 0, 'Temporary housing needed'],
  ];
  seed.forEach((row) => insert.run(...row));
}

function getRequests(status) {
  if (status) return db.prepare('SELECT * FROM requests WHERE status = ? ORDER BY priority DESC, created_at ASC').all(status);
  return db.prepare('SELECT * FROM requests ORDER BY created_at DESC').all();
}

app.get('/api/dashboard', (req, res) => {
  const requests = db.prepare('SELECT * FROM requests').all();
  const inventory = db.prepare('SELECT * FROM inventory').all();
  const allocationCount = db.prepare('SELECT COUNT(*) AS count FROM allocations').get().count;
  res.json({
    totalRequests: requests.length,
    pendingRequests: requests.filter((item) => item.status === 'Pending').length,
    completedRequests: requests.filter((item) => item.status === 'Completed').length,
    partialRequests: requests.filter((item) => item.status === 'Partial').length,
    availableResources: inventory.reduce((sum, item) => sum + item.available, 0),
    allocatedResources: inventory.reduce((sum, item) => sum + item.allocated, 0),
    allocationCount,
    inventory,
    recentRequests: [...requests].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5),
  });
});

app.get('/api/requests', (req, res) => res.json(getRequests(req.query.status)));

app.post('/api/requests', (req, res) => {
  const { id, area, location, resource, quantity, priority, notes = '' } = req.body;
  if (!id || !area || !location || !resource || !Number.isInteger(Number(quantity)) || Number(quantity) <= 0 || !Number.isInteger(Number(priority)) || Number(priority) < 1 || Number(priority) > 100) {
    return res.status(400).json({ error: 'Please provide valid request details and a priority between 1 and 100.' });
  }
  if (db.prepare('SELECT 1 FROM requests WHERE id = ?').get(id)) {
    return res.status(409).json({ error: 'A request with this ID already exists.' });
  }
  db.prepare(`INSERT INTO requests (id, area, location, resource, quantity, priority, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)`).run(id.trim().toUpperCase(), area.trim(), location.trim(), resource, Number(quantity), Number(priority), notes.trim());
  res.status(201).json({ message: 'Relief request created successfully.' });
});

app.put('/api/requests/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Request not found.' });
  const quantity = Number(req.body.quantity);
  const priority = Number(req.body.priority);
  if (!Number.isInteger(quantity) || quantity <= 0 || !Number.isInteger(priority) || priority < 1 || priority > 100) {
    return res.status(400).json({ error: 'Quantity and priority are invalid.' });
  }
  db.prepare(`UPDATE requests SET area=?, location=?, resource=?, quantity=?, priority=?, notes=?, updated_at=CURRENT_TIMESTAMP
    WHERE id=?`).run(req.body.area, req.body.location, req.body.resource, quantity, priority, req.body.notes || '', req.params.id);
  res.json({ message: 'Request updated successfully.' });
});

app.delete('/api/requests/:id', (req, res) => {
  const transaction = db.transaction(() => {
    db.prepare('DELETE FROM allocations WHERE request_id = ?').run(req.params.id);
    const result = db.prepare('DELETE FROM requests WHERE id = ?').run(req.params.id);
    if (!result.changes) throw new Error('Request not found');
  });
  try { transaction(); res.json({ message: 'Request deleted successfully.' }); }
  catch (error) { res.status(404).json({ error: error.message }); }
});

app.get('/api/requests/search/:id', (req, res) => {
  const all = getRequests();
  const sorted = [...all].sort((a, b) => a.id.localeCompare(b.id));
  const found = binarySearch(sorted, req.params.id.toUpperCase());
  res.json(found ? { found: true, request: found } : { found: false });
});

app.get('/api/inventory', (req, res) => res.json(db.prepare('SELECT * FROM inventory ORDER BY name').all()));

app.post('/api/inventory', (req, res) => {
  const { name, available, unit } = req.body;
  if (!name || !Number.isInteger(Number(available)) || Number(available) < 0) {
    return res.status(400).json({ error: 'Enter a resource name and valid available quantity.' });
  }
  try {
    db.prepare('INSERT INTO inventory (name, available, unit) VALUES (?, ?, ?)').run(name.trim(), Number(available), unit || 'units');
    res.status(201).json({ message: 'Resource added successfully.' });
  } catch (error) {
    res.status(409).json({ error: 'This resource already exists.' });
  }
});

app.put('/api/inventory/:id', (req, res) => {
  const available = Number(req.body.available);
  if (!Number.isInteger(available) || available < 0) return res.status(400).json({ error: 'Available quantity is invalid.' });
  db.prepare('UPDATE inventory SET available=?, unit=?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
    .run(available, req.body.unit || 'units', req.params.id);
  res.json({ message: 'Inventory updated successfully.' });
});

app.get('/api/priority', (req, res) => {
  const pending = getRequests('Pending');
  const heap = new MaxHeap();
  pending.forEach((request) => heap.push(request));
  const ordered = [];
  let item;
  while ((item = heap.pop())) ordered.push(item);
  res.json(ordered);
});

app.post('/api/allocate', (req, res) => {
  const { requestId } = req.body;
  const request = db.prepare('SELECT * FROM requests WHERE id = ?').get(requestId);
  if (!request) return res.status(404).json({ error: 'Request not found.' });
  if (request.status === 'Completed') return res.status(400).json({ error: 'This request is already completed.' });

  const inventory = db.prepare('SELECT * FROM inventory WHERE name = ?').get(request.resource);
  if (!inventory) return res.status(400).json({ error: 'No inventory exists for this resource.' });

  const remainingNeed = request.quantity - request.allocated_quantity;
  const allocated = Math.min(inventory.available, remainingNeed);
  const transaction = db.transaction(() => {
    db.prepare('UPDATE inventory SET available = available - ?, allocated = allocated + ?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
      .run(allocated, allocated, inventory.id);
    const status = allocated >= remainingNeed ? 'Completed' : (allocated > 0 ? 'Partial' : 'Pending');
    db.prepare('UPDATE requests SET allocated_quantity = allocated_quantity + ?, status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
      .run(allocated, status, request.id);
    db.prepare(`INSERT INTO allocations
      (request_id, area, resource, requested_quantity, allocated_quantity, status)
      VALUES (?, ?, ?, ?, ?, ?)`).run(request.id, request.area, request.resource, request.quantity, allocated, status);
  });
  transaction();
  res.json({ allocated, status: allocated >= remainingNeed ? 'Completed' : (allocated > 0 ? 'Partial' : 'Pending'), remaining: remainingNeed - allocated });
});

app.post('/api/process-next', (req, res) => {
  const pending = getRequests('Pending').concat(getRequests('Partial'));
  const heap = new MaxHeap();
  pending.forEach((request) => heap.push(request));
  const next = heap.pop();
  if (!next) return res.json({ processed: false, message: 'There are no pending requests.' });

  const inventory = db.prepare('SELECT * FROM inventory WHERE name = ?').get(next.resource);
  if (!inventory) return res.status(400).json({ error: `No inventory for ${next.resource}.` });
  const remainingNeed = next.quantity - next.allocated_quantity;
  const allocated = Math.min(inventory.available, remainingNeed);
  db.prepare('UPDATE inventory SET available = available - ?, allocated = allocated + ? WHERE id = ?').run(allocated, allocated, inventory.id);
  const status = allocated >= remainingNeed ? 'Completed' : (allocated > 0 ? 'Partial' : 'Pending');
  db.prepare('UPDATE requests SET allocated_quantity = allocated_quantity + ?, status=? WHERE id=?').run(allocated, status, next.id);
  db.prepare(`INSERT INTO allocations (request_id, area, resource, requested_quantity, allocated_quantity, status)
    VALUES (?, ?, ?, ?, ?, ?)`).run(next.id, next.area, next.resource, next.quantity, allocated, status);
  res.json({ processed: true, request: next.id, area: next.area, allocated, status });
});

app.get('/api/allocations', (req, res) => res.json(db.prepare('SELECT * FROM allocations ORDER BY created_at DESC, id DESC').all()));

app.post('/api/analysis/run', (req, res) => {
  const size = Math.min(Math.max(Number(req.body.size) || 1000, 10), 10000);
  const dataset = Array.from({ length: size }, (_, index) => ({ id: index, priority: (index * 37) % 101 }));

  const heapStart = performance.now();
  const heap = new MaxHeap();
  dataset.forEach((item) => heap.push(item));
  while (heap.size()) heap.pop();
  const heapTime = performance.now() - heapStart;

  const mergeStart = performance.now();
  mergeSort(dataset);
  const mergeTime = performance.now() - mergeStart;

  const sorted = dataset.map((item) => ({ ...item, id: `REQ-${String(item.id).padStart(4, '0')}` })).sort((a, b) => a.id.localeCompare(b.id));
  const searchTarget = sorted[Math.floor(sorted.length / 2)].id;
  const searchStart = performance.now();
  binarySearch(sorted, searchTarget);
  const searchTime = performance.now() - searchStart;

  let collisions = 0;
  const tableSize = Math.max(1, Math.floor(size * 1.3));
  const slots = new Set();
  const hashStart = performance.now();
  for (const item of sorted) {
    const slot = hashIndex(item.id, tableSize);
    if (slots.has(slot)) collisions++;
    slots.add(slot);
  }
  const hashTime = performance.now() - hashStart;

  res.json({
    size,
    repeat: 1,
    results: [
      { name: 'Max Heap', operation: 'Priority queue', timeMs: heapTime, comparisons: size * Math.ceil(Math.log2(size + 1)), complexity: 'O(log n) insert/pop' },
      { name: 'Merge Sort', operation: 'Descending request sort', timeMs: mergeTime, comparisons: size * Math.ceil(Math.log2(size + 1)), complexity: 'O(n log n)' },
      { name: 'Binary Search', operation: 'Sorted ID lookup', timeMs: searchTime, comparisons: Math.ceil(Math.log2(size + 1)), complexity: 'O(log n)' },
      { name: 'Hash Index', operation: 'ID hash computation', timeMs: hashTime, comparisons: collisions, complexity: 'Expected O(1)' },
    ],
  });
});

app.get('/api/analysis/history', (req, res) => {
  res.json({ sizes: [100, 500, 1000, 5000, 10000] });
});

app.get('*splat', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'API route not found.' });
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`Smart Relief System running at http://localhost:${port}`));
