// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-shell.js
// Description: Shell Sort implementation for interactive visualizer
//
// Capabilities:
// - Gap-based insertion sorting
// - Animated bar updates and pitch-based sound for operations
//
// Assumptions:
// - Input values are pixel heights
//
// Dependencies:
// - scripts.js (provides audio, DOM, and control utilities)
//
// Usage:
// - Called via shellSort({ updateTimer, stopTimer, logSort })
//
// Version: 1.1.0
// Last Updated: 2025-05-01
// ================================================================

import {
  getBars, getArray, getSpeed,
  isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

export const shellSortMeta = {
  name: 'Shell Sort',
  paradigm:   'Insertion-based',
  worstCase:  'O(n²)',      // depends on gap sequence
  avgCase:    'O(n^(3/2))', // typical Ciura gaps
  bestCase:   'O(n log n)',
  extraSpace: 'O(1)',
  stable:     false,
  adaptive:   false
};

export async function shellSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();
  const array = getArray();
  const n = array.length;
  let comparisonCount = 0;

  const animationStart = performance.now();
  let pausedDuration = 0;
  let pauseStart = 0;

  for (let gap = Math.floor(n / 2); gap > 0 && !isSortStopped(); gap = Math.floor(gap / 2)) {
    for (let i = gap; i < n && !isSortStopped(); i++) {
      let temp = array[i];
      let j = i;

      bars[i].classList.add("active");

      while (j >= gap && array[j - gap] > temp && !isSortStopped()) {
        if (isSortPaused()) {
          pauseStart = performance.now();
          await waitWhilePaused();
          pausedDuration += performance.now() - pauseStart;
        }

        bars[j - gap].classList.add("active");

        comparisonCount++;
        document.getElementById("comparison-count").textContent = `🔍 Comparisons: ${comparisonCount}`;
        playToneForBar(array[j], "compare");

        array[j] = array[j - gap];
        bars[j].style.height = `${array[j]}px`;
        playToneForBar(array[j], "swap");

        await new Promise(r => setTimeout(r, 101 - getSpeed()));
        bars[j - gap].classList.remove("active");

        j -= gap;
      }

      array[j] = temp;
      bars[j].style.height = `${temp}px`;
      bars[i].classList.remove("active");
    }
  }

  for (let i = 0; i < n; i++) {
    bars[i].classList.add("sorted");
  }

  stopTimer();
  const duration = (performance.now() - animationStart - pausedDuration) / 1000;
  logSort("shell", duration, getSpeed(), comparisonCount);
}
