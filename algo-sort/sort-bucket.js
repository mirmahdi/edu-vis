// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-bucket.js
// Description: Bucket Sort implementation with visual and audio feedback
//
// Capabilities:
// - Distributes elements into a fixed number of buckets based on value range
// - Sorts each bucket using built-in JS sort
// - Animates bar height changes during reconstruction
// - Plays audio cues for distribution (compare) and reconstruction (swap)
//
// Dependencies:
// - scripts.js (shared display/audio/state helpers)
//
// Usage:
// - Called from scripts.js as bucketSort({ updateTimer, stopTimer, logSort })
//
// Version: 1.1.0
// Last Updated: 2025-05-01
// ================================================================

import {
  getBars, getArray, getSpeed,
  isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

export const bucketSortMeta = {
  name: 'Bucket Sort',
  paradigm:   'Distribution-based',
  worstCase:  'O(n²)',
  avgCase:    'O(n + k)',
  bestCase:   'O(n + k)',
  extraSpace: 'O(n + k)',
  stable:     true,
  adaptive:   false
};

export async function bucketSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();
  const array = getArray();
  const n = array.length;
  let comparisonCount = 0;

  const animationStart = performance.now();
  let pausedDuration = 0;
  let pauseStart = 0;

  // Determine bucket parameters
  const minVal = Math.min(...array);
  const maxVal = Math.max(...array);
  const range = maxVal - minVal + 1;
  const bucketCount = Math.floor(Math.sqrt(n)) || 1;
  const buckets = Array.from({ length: bucketCount }, () => []);

  // Distribution phase
  for (let i = 0; i < n && !isSortStopped(); i++) {
    if (isSortPaused()) {
      pauseStart = performance.now();
      await waitWhilePaused();
      pausedDuration += performance.now() - pauseStart;
    }

    const val = array[i];
    comparisonCount++;
    document.getElementById("comparison-count").textContent = `🔍 Comparisons: ${comparisonCount}`;
    playToneForBar(val, "compare");

    const idx = Math.floor(((val - minVal) / range) * bucketCount);
    buckets[idx].push(val);

    await new Promise(r => setTimeout(r, 101 - getSpeed()));
  }

  // Sort each bucket using built-in sort
  for (let bucket of buckets) {
    bucket.sort((a, b) => a - b);
  }

  // Reconstruction phase
  let index = 0;
  for (let bucket of buckets) {
    for (let val of bucket) {
      if (isSortStopped()) break;

      if (isSortPaused()) {
        pauseStart = performance.now();
        await waitWhilePaused();
        pausedDuration += performance.now() - pauseStart;
      }

      array[index] = val;
      bars[index].style.height = `${val}px`;
      playToneForBar(val, "swap");

      comparisonCount++;
      document.getElementById("comparison-count").textContent = `🔍 Comparisons: ${comparisonCount}`;

      bars[index].classList.add("sorted");
      await new Promise(r => setTimeout(r, 101 - getSpeed()));
      index++;
    }
    if (isSortStopped()) break;
  }

  stopTimer();
  const duration = (performance.now() - animationStart - pausedDuration) / 1000;
  logSort("bucket", duration, getSpeed(), comparisonCount);
}
