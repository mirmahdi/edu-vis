// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-counting.js
// Description: Counting Sort implementation (non-comparison-based)
//
// Capabilities:
// - Sorts non-negative integers using counting buckets
// - Rebuilds and updates visual bar array with sound feedback
//
// Assumptions:
// - Only handles non-negative integers
// - Values are pixel heights (not normalized)
//
// Dependencies:
// - scripts.js (shared display/audio/state helpers)
//
// Usage:
// - Called from scripts.js as countingSort({ updateTimer, stopTimer, logSort })
//
// Version: 1.1.0
// Last Updated: 2025-05-01
// ================================================================

import {
  getBars, getArray, getSpeed,
  isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

export const countingSortMeta = {
  name: 'Counting Sort',
  paradigm:   'Distribution-based',
  worstCase:  'O(n + k)',
  avgCase:    'O(n + k)',
  bestCase:   'O(n + k)',
  extraSpace: 'O(n + k)',
  stable:     true,
  adaptive:   false
};

export async function countingSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();
  const array = getArray();
  const n = array.length;
  let comparisonCount = 0;

  const animationStart = performance.now();
  let pausedDuration = 0;
  let pauseStart = 0;

  const max = Math.max(...array);
  const count = Array(max + 1).fill(0);

  // Count frequencies
  for (let i = 0; i < n; i++) {
    count[array[i]]++;
    comparisonCount++;
    document.getElementById("comparison-count").textContent = `🔍 Comparisons: ${comparisonCount}`;
    playToneForBar(array[i], "compare");
    await new Promise(r => setTimeout(r, 101 - getSpeed()));
  }

  // Rebuild sorted array
  let index = 0;
  for (let val = 0; val <= max && !isSortStopped(); val++) {
    while (count[val]-- > 0 && !isSortStopped()) {
      if (isSortPaused()) {
        pauseStart = performance.now();
        await waitWhilePaused();
        pausedDuration += performance.now() - pauseStart;
      }

      array[index] = val;
      bars[index].style.height = `${val}px`;
      bars[index].classList.add("sorted");
      playToneForBar(val, "swap");

      await new Promise(r => setTimeout(r, 101 - getSpeed()));
      index++;
    }
  }

  stopTimer();
  const duration = (performance.now() - animationStart - pausedDuration) / 1000;
  logSort("counting", duration, getSpeed(), comparisonCount);
}
