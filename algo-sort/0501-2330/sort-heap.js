// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-heap.js
// Description: Heap Sort implementation for sorting visualizer
//
// Capabilities:
// - Builds a max heap from input array
// - Repeatedly extracts the max and maintains heap structure
// - Plays sound and animates swaps during sorting
//
// Assumptions:
// - Input array values are pixel heights (not normalized)
//
// Dependencies:
// - scripts.js (provides shared UI/audio/timing helpers)
//
// Usage:
// - Called via heapSort({ updateTimer, stopTimer, logSort })
//
// Version: 1.1.0
// Last Updated: 2025-05-01
// ================================================================

import {
  getBars, getArray, getSpeed,
  isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

export const heapSortMeta = {
  name: 'Heap Sort',
  paradigm:   'Selection-based',
  worstCase:  'O(n log n)',
  avgCase:    'O(n log n)',
  bestCase:   'O(n log n)',
  extraSpace: 'O(1)',
  stable:     false,
  adaptive:   false
};

export async function heapSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();
  const array = getArray();
  let n = array.length;
  let comparisonCount = 0;

  const animationStart = performance.now();
  let pausedDuration = 0;
  let pauseStart = 0;

  async function heapify(size, i) {
    let largest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;

    if (isSortPaused()) {
      pauseStart = performance.now();
      await waitWhilePaused();
      pausedDuration += performance.now() - pauseStart;
    }
    if (isSortStopped()) return;

    if (left < size && array[left] > array[largest]) largest = left;
    if (right < size && array[right] > array[largest]) largest = right;

    comparisonCount++;
    document.getElementById("comparison-count").textContent = `🔍 Comparisons: ${comparisonCount}`;
    playToneForBar(array[i], "compare");

    if (largest !== i) {
      [array[i], array[largest]] = [array[largest], array[i]];
      bars[i].style.height = `${array[i]}px`;
      bars[largest].style.height = `${array[largest]}px`;
      playToneForBar(array[i], "swap");
      await new Promise(r => setTimeout(r, 101 - getSpeed()));
      await heapify(size, largest);
    }
  }

  // Build max heap
  for (let i = Math.floor(n / 2) - 1; i >= 0 && !isSortStopped(); i--) {
    await heapify(n, i);
  }

  // Extract elements one by one
  for (let i = n - 1; i > 0 && !isSortStopped(); i--) {
    [array[0], array[i]] = [array[i], array[0]];
    bars[0].style.height = `${array[0]}px`;
    bars[i].style.height = `${array[i]}px`;
    bars[i].classList.add("sorted");
    playToneForBar(array[i], "swap");
    await new Promise(r => setTimeout(r, 101 - getSpeed()));
    await heapify(i, 0);
  }

  bars[0].classList.add("sorted");

  stopTimer();
  const duration = (performance.now() - animationStart - pausedDuration) / 1000;
  logSort("heap", duration, getSpeed(), comparisonCount);
}
