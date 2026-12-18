export class MaxHeap {
  constructor() { this.values = []; }

  size() { return this.values.length; }

  peek() { return this.values[0] ?? null; }

  push(item) {
    this.values.push(item);
    this.bubbleUp(this.values.length - 1);
  }

  pop() {
    if (!this.values.length) return null;
    const highest = this.values[0];
    const end = this.values.pop();
    if (this.values.length) {
      this.values[0] = end;
      this.bubbleDown(0);
    }
    return highest;
  }

  bubbleUp(index) {
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.compare(this.values[index], this.values[parent]) <= 0) break;
      [this.values[index], this.values[parent]] = [this.values[parent], this.values[index]];
      index = parent;
    }
  }

  bubbleDown(index) {
    while (true) {
      const left = index * 2 + 1;
      const right = left + 1;
      let largest = index;
      if (left < this.values.length && this.compare(this.values[left], this.values[largest]) > 0) largest = left;
      if (right < this.values.length && this.compare(this.values[right], this.values[largest]) > 0) largest = right;
      if (largest === index) break;
      [this.values[index], this.values[largest]] = [this.values[largest], this.values[index]];
      index = largest;
    }
  }

  compare(a, b) {
    if (a.priority !== b.priority) return a.priority - b.priority;
    const aTime = new Date(a.created_at).getTime();
    const bTime = new Date(b.created_at).getTime();
    return bTime - aTime;
  }
}

export function mergeSort(items, getter = (item) => item.priority) {
  if (items.length <= 1) return [...items];
  const middle = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, middle), getter);
  const right = mergeSort(items.slice(middle), getter);
  return merge(left, right, getter);
}

function merge(left, right, getter) {
  const output = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    const leftValue = getter(left[i]);
    const rightValue = getter(right[j]);
    if (leftValue >= rightValue) output.push(left[i++]);
    else output.push(right[j++]);
  }
  return output.concat(left.slice(i), right.slice(j));
}

export function binarySearch(sortedItems, targetId) {
  let low = 0;
  let high = sortedItems.length - 1;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if (sortedItems[middle].id === targetId) return sortedItems[middle];
    if (sortedItems[middle].id < targetId) low = middle + 1;
    else high = middle - 1;
  }
  return null;
}

export function hashIndex(id, tableSize) {
  let hash = 5381;
  for (let i = 0; i < id.length; i++) hash = ((hash << 5) + hash) + id.charCodeAt(i);
  return Math.abs(hash) % tableSize;
}
