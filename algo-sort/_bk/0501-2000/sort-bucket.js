// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-bucket.js
// Description: Bucket Sort for floating-point values in [0, 1)
//
// Capabilities:
// - Distributes input into uniform buckets
// - Sorts each bucket individually (using Insertion Sort)
// - Merges all buckets to produce sorted result
//
// Assumptions:
// - Input values are real numbers in range [0, 1)
// - Works best for uniformly distributed floating-point data
//
// Dependencies:
// - scripts.js (shared UI and sound utilities)
//
// Usage:
// - Called from scripts.js as bucketSort({ updateTimer, stopTimer, logSort })
//
// Version: 0.1.0
// Last Updated: 2025-04-29
// ================================================================

import {
  getBars, getArray, getSpeed,
  isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

export async function bucketSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();
  const array = getArray();
  const n = array.length;
  let comparisonCount = 0;

  // Create n empty buckets
  const buckets = Array.from({ length: n }, () => []);

  // Distribute values into buckets based on value * n
  for (let i = 0; i < n; i++) {
    const index = Math.floor(array[i] * n);
    buckets[index].push(array[i]);
    comparisonCount++;
    document.getElementById("comparison-count").textContent = `🔍 Comparisons: ${comparisonCount}`;
    playToneForBar(array[i], "compare");
    await new Promise(r => setTimeout(r, 101 - getSpeed()));
  }

  // Sort each bucket using simple insertion sort
  for (let bucket of buckets) {
    for (let i = 1; i < bucket.length; i++) {
      let key = bucket[i];
      let j = i - 1;
      while (j >= 0 && bucket[j] > key) {
        bucket[j + 1] = bucket[j];
        j--;
      }
      bucket[j + 1] = key;
    }
  }

  // Concatenate buckets into array and update bars
  let index = 0;
  for (const bucket of buckets) {
    for (const val of bucket) {
      array[index] = val;
      bars[index].style.height = `${val}px`;
      playToneForBar(val, "swap");
      bars[index].classList.add("sorted");
      await new Promise(r => setTimeout(r, 101 - getSpeed()));
      index++;
    }
  }

  stopTimer();
  const duration = (performance.now() - performance.timing.navigationStart) / 1000;
  logSort("bucket", duration, getSpeed(), comparisonCount);
} 
