// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-quick.js
// Description: Quick Sort implementation for visual sorting tool
//
// Capabilities:
// - Recursively partitions and sorts the array
// - Plays audio cues for compares and swaps
// - Updates DOM bars visually during in-place operations
//
// Dependencies:
// - scripts.js (shared UI and audio logic)
//
// Usage:
// - Called from scripts.js as quickSort({ updateTimer, stopTimer, logSort })
//
// Version: 1.1.0
// Last Updated: 2025-05-01
// ================================================================

import {
  getBars, getArray, getSpeed,
  isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

export const quickSortMeta = {
  name: 'Quick Sort',
  paradigm:   'Divide-&-Conquer',
  worstCase:  'O(n²)',
  avgCase:    'O(n log n)',
  bestCase:   'O(n log n)',
  extraSpace: 'O(log n)',
  stable:     false,
  adaptive:   false
};

export async function quickSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();
  const array = getArray();
  const n = array.length;
  let comparisonCount = 0;

  const animationStart = performance.now();
  let pausedDuration = 0;
  let pauseStart = 0;

  async function partition(low, high) {
    const pivot = array[high];
    bars[high].classList.add("active");
    let i = low - 1;

    for (let j = low; j < high && !isSortStopped(); j++) {
      if (isSortPaused()) {
        pauseStart = performance.now();
        await waitWhilePaused();
        pausedDuration += performance.now() - pauseStart;
      }

      bars[j].classList.add("active");
      comparisonCount++;
      document.getElementById("comparison-count").textContent = `🔍 Comparisons: ${comparisonCount}`;
      playToneForBar(array[j], "compare");
      await new Promise(r => setTimeout(r, 101 - getSpeed()));

      if (array[j] < pivot) {
        i++;
        [array[i], array[j]] = [array[j], array[i]];
        bars[i].style.height = `${array[i]}px`;
        bars[j].style.height = `${array[j]}px`;
        playToneForBar(array[i], "swap");
      }

      bars[j].classList.remove("active");
    }

    [array[i + 1], array[high]] = [array[high], array[i + 1]];
    bars[i + 1].style.height = `${array[i + 1]}px`;
    bars[high].style.height = `${array[high]}px`;
    bars[high].classList.remove("active");
    playToneForBar(array[i + 1], "swap");

    return i + 1;
  }

  async function quickSortRecursive(low, high) {
    if (low < high && !isSortStopped()) {
      const pi = await partition(low, high);
      await quickSortRecursive(low, pi - 1);
      await quickSortRecursive(pi + 1, high);
    }
  }

  await quickSortRecursive(0, n - 1);

  for (let i = 0; i < n; i++) {
    bars[i].classList.add("sorted");
  }

  stopTimer();
  const duration = (performance.now() - animationStart - pausedDuration) / 1000;
  logSort("quick", duration, getSpeed(), comparisonCount);
} 
