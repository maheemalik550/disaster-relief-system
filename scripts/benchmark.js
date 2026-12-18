import { performance } from 'node:perf_hooks';
import { MaxHeap, mergeSort, binarySearch, hashIndex } from '../src/algorithms.js';

const sizes = [100, 500, 1000, 5000, 10000];
const repeats = 7;

function mean(values) { return values.reduce((sum, value) => sum + value, 0) / values.length; }

for (const size of sizes) {
  const heapTimes = [];
  const mergeTimes = [];
  const binaryTimes = [];
  const hashTimes = [];
  let hashCollisions = 0;

  for (let repeat = 0; repeat < repeats + 2; repeat++) {
    const dataset = Array.from({ length: size }, (_, index) => ({ id: index, priority: (index * 37) % 101, created_at: '2026-01-01' }));

    const heapStart = performance.now();
    const heap = new MaxHeap();
    dataset.forEach((item) => heap.push(item));
    while (heap.size()) heap.pop();
    const heapTime = performance.now() - heapStart;

    const mergeStart = performance.now();
    mergeSort(dataset);
    const mergeTime = performance.now() - mergeStart;

    const sorted = Array.from({ length: size }, (_, index) => ({ id: `REQ-${String(index).padStart(4, '0')}` }));
    const target = sorted[Math.floor(size / 2)].id;
    const binaryStart = performance.now();
    binarySearch(sorted, target);
    const binaryTime = performance.now() - binaryStart;

    const tableSize = Math.max(1, Math.floor(size * 1.3));
    const slots = new Set();
    hashCollisions = 0;
    const hashStart = performance.now();
    for (const item of sorted) {
      const slot = hashIndex(item.id, tableSize);
      if (slots.has(slot)) hashCollisions++;
      slots.add(slot);
    }
    const hashTime = performance.now() - hashStart;

    if (repeat >= 2) {
      heapTimes.push(heapTime);
      mergeTimes.push(mergeTime);
      binaryTimes.push(binaryTime);
      hashTimes.push(hashTime);
    }
  }

  console.log(JSON.stringify({
    size,
    repeats,
    heapMs: mean(heapTimes),
    mergeMs: mean(mergeTimes),
    binaryMs: mean(binaryTimes),
    hashMs: mean(hashTimes),
    binaryComparisons: Math.ceil(Math.log2(size + 1)),
    hashCollisions
  }));
}
