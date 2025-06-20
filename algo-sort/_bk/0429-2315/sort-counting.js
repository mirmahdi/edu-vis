// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-counting.js
// Description: Counting Sort implementation (non-comparison-based)
//
// Capabilities:
// - Sorts non-negative integers using counting buckets
// - Rebuilds and updates visual bar array
//
// Assumptions:
// - Only handles non-negative integers
//
// Dependencies:
// - scripts.js (shared display/audio/state helpers)
//
// Usage:
// - Called from scripts.js as countingSort({ updateTimer, stopTimer, logSort })
//
// Version: 0.1.0
// Last Updated: 2025-04-29
// ================================================================

import {
  getBars, getArray, getSpeed,
  isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

export async function countingSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();
  const array = getArray();
  const max = Math.max(...array);
  const count = Array(max + 1).fill(0);
  const n = array.length;
  let comparisonCount = 0;

  // Count occurrences
  for (let i = 0; i < n; i++) {
    count[array[i]]++;
    comparisonCount++;
    document.getElementById("comparison-count").textContent = `🔍 Comparisons: ${comparisonCount}`;
    playToneForBar(array[i], "compare");
    await new Promise(r => setTimeout(r, 101 - getSpeed()));
  }

  // Rebuild array from counts
  let index = 0;
  for (let val = 0; val <= max && !isSortStopped(); val++) {
    while (count[val]-- > 0 && !isSortStopped()) {
      array[index] = val;
      bars[index].style.height = `${val}px`;
      playToneForBar(val, "swap");
      bars[index].classList.add("sorted");
      index++;
      await new Promise(r => setTimeout(r, 101 - getSpeed()));
    }
  }

  stopTimer();
  const duration = (performance.now() - performance.timing.navigationStart) / 1000;
  logSort("counting", duration, getSpeed(), comparisonCount);
} 
