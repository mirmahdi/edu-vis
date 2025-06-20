// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-insertion.js
// Description: Insertion Sort implementation for visualizer
//
// Capabilities:
// - Visually animates Insertion Sort comparisons and swaps
// - Plays tone on compare and swap using height-based pitch
// - Tracks pause time and logs accurate duration
//
// Dependencies:
// - scripts.js (provides UI state, tone playback, and timing helpers)
//
// Usage:
// - Called from scripts.js as insertionSort({ updateTimer, stopTimer, logSort })
//
// Version: 1.1.0
// Last Updated: 2025-05-01
// ================================================================

import {
  getBars, getArray, getSpeed,
  isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

export const insertionSortMeta = {
  name: 'Insertion Sort',
  paradigm:   'Insertion-based',
  worstCase:  'O(n²)',
  avgCase:    'O(n²)',
  bestCase:   'O(n)',
  extraSpace: 'O(1)',
  stable:     true,
  adaptive:   true
};

export async function insertionSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();
  const array = getArray();
  let comparisonCount = 0;

  const animationStart = performance.now();
  let pausedDuration = 0;
  let pauseStart = 0;

  for (let i = 1; i < array.length && !isSortStopped(); i++) {
    let j = i;
    bars[j].classList.add("active");

    while (j > 0 && array[j - 1] > array[j] && !isSortStopped()) {
      if (isSortPaused()) {
        pauseStart = performance.now();
        await waitWhilePaused();
        pausedDuration += performance.now() - pauseStart;
      }

      bars[j - 1].classList.add("active");
      comparisonCount++;
      document.getElementById("comparison-count").textContent = `🔍 Comparisons: ${comparisonCount}`;
      playToneForBar(array[j], "compare");

      [array[j], array[j - 1]] = [array[j - 1], array[j]];
      bars[j].style.height = `${array[j]}px`;
      bars[j - 1].style.height = `${array[j - 1]}px`;
      playToneForBar(array[j], "swap");

      await new Promise(r => setTimeout(r, 101 - getSpeed()));
      bars[j].classList.remove("active");
      bars[j - 1].classList.remove("active");
      j--;
    }

    bars[j].classList.remove("active");
  }

  for (let i = 0; i < bars.length; i++) {
    bars[i].classList.add("sorted");
  }

  stopTimer();
  const duration = (performance.now() - animationStart - pausedDuration) / 1000;
  logSort("insertion", duration, getSpeed(), comparisonCount);
}
