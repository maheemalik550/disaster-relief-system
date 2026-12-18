import test from 'node:test';
import assert from 'node:assert/strict';
import { MaxHeap, mergeSort, binarySearch } from '../src/algorithms.js';

test('MaxHeap processes highest priority first', () => {
  const heap = new MaxHeap();
  heap.push({ priority: 40, created_at: '2026-01-01' });
  heap.push({ priority: 90, created_at: '2026-01-02' });
  heap.push({ priority: 70, created_at: '2026-01-03' });
  assert.equal(heap.pop().priority, 90);
  assert.equal(heap.pop().priority, 70);
  assert.equal(heap.pop().priority, 40);
});

test('MaxHeap uses oldest request first for equal priorities', () => {
  const heap = new MaxHeap();
  heap.push({ priority: 80, created_at: '2026-01-02' });
  heap.push({ priority: 80, created_at: '2026-01-01' });
  assert.equal(heap.pop().created_at, '2026-01-01');
});

test('mergeSort descending priority sort', () => {
  const sorted = mergeSort([{ priority: 20 }, { priority: 95 }, { priority: 60 }]);
  assert.deepEqual(sorted.map((item) => item.priority), [95, 60, 20]);
});

test('binarySearch finds records and misses safely', () => {
  const items = [{ id: 'REQ-001' }, { id: 'REQ-002' }, { id: 'REQ-003' }];
  assert.equal(binarySearch(items, 'REQ-002').id, 'REQ-002');
  assert.equal(binarySearch(items, 'REQ-999'), null);
});
