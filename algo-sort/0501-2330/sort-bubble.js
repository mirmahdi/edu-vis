// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-bubble.js
// Description: Bubble Sort implementation for visualizer
//
// Capabilities:
// - Visually animates Bubble Sort comparisons and swaps
// - Plays tone on compare and swap using height-based pitch
//
// Dependencies:
// - scripts.js (provides UI state, tone playback, and timing helpers)
//
// Usage:
// - Called from scripts.js using bubbleSort({ updateTimer, stopTimer, logSort })
//
// Version: 0.1.1
// Last Updated: 2025-05-01
// ================================================================

import {
  getBars, getArray, getSpeed, isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

export const bubbleSortMeta = {
  name:       'Bubble Sort',
  paradigm:   'Exchange-based',
  worstCase:  'O(n²)',
  avgCase:    'O(n²)',
  bestCase:   'O(n)',
  extraSpace: 'O(1)',
  stable:     true,
  adaptive:   true
};

export async function bubbleSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();       // DOM bars
  const array = getArray();     // Internal value array
  const n = bars.length;
  let comparisonCount = 0;

  const animationStart = performance.now(); // ✅ Use proper baseline
  let pausedDuration = 0;
  let pauseStart = 0;

  for (let i = 0; i < n - 1 && !isSortStopped(); i++) {
    for (let j = 0; j < n - i - 1 && !isSortStopped(); j++) {
      if (isSortPaused()) {
        pauseStart = performance.now();
        await waitWhilePaused();
        pausedDuration += performance.now() - pauseStart;
      }

      bars[j].classList.add("active");
      bars[j + 1].classList.add("active");

      comparisonCount++;
      document.getElementById("comparison-count").textContent = `🔍 Comparisons: ${comparisonCount}`;
      playToneForBar(array[j], "compare");

      if (array[j] > array[j + 1]) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        bars[j].style.height = `${array[j]}px`;
        bars[j + 1].style.height = `${array[j + 1]}px`;
        playToneForBar(array[j], "swap");
      }

      await new Promise(r => setTimeout(r, 101 - getSpeed()));
      bars[j].classList.remove("active");
      bars[j + 1].classList.remove("active");
    }
    bars[n - i - 1].classList.add("sorted");
  }

  bars[0].classList.add("sorted");

  stopTimer();
  const duration = (performance.now() - animationStart - pausedDuration) / 1000; // ✅ FIXED
  logSort("bubble", duration, getSpeed(), comparisonCount);
} 
