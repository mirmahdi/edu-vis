// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-selection.js
// Description: Selection Sort implementation for visualizer
//
// Capabilities:
// - Visually animates Selection Sort using bar comparisons
// - Plays compare and swap tones based on bar height
// - Reports comparison count and duration via shared interface
//
// Dependencies:
// - scripts.js (provides shared UI, audio, and control functions)
//
// Usage:
// - Called by scripts.js via selectionSort({ updateTimer, stopTimer, logSort })
//
// Version: 0.1.1
// Last Updated: 2025-05-01
// ================================================================

import {
  getBars, getArray, getSpeed, isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

export const selectionSortMeta = {
  name: 'Selection Sort',
  paradigm:   'Selection-based',
  worstCase:  'O(n²)',
  avgCase:    'O(n²)',
  bestCase:   'O(n²)',
  extraSpace: 'O(1)',
  stable:     false,
  adaptive:   false
};

// Main Selection Sort logic with comparison tracking and audio
export async function selectionSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();
  const array = getArray();
  const n = bars.length;
  let comparisonCount = 0;

  const animationStart = performance.now();
  let pausedDuration = 0;
  let pauseStart = 0;

  for (let i = 0; i < n && !isSortStopped(); i++) {
    let min = i;
    bars[min].classList.add("active");

    for (let j = i + 1; j < n && !isSortStopped(); j++) {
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

      if (array[j] < array[min]) {
        bars[min].classList.remove("active");
        min = j;
        bars[min].classList.add("active");
      } else {
        bars[j].classList.remove("active");
      }
    }

    if (min !== i) {
      [array[i], array[min]] = [array[min], array[i]];
      bars[i].style.height = `${array[i]}px`;
      bars[min].style.height = `${array[min]}px`;
      playToneForBar(array[i], "swap");
    }

    bars[min].classList.remove("active");
    bars[i].classList.add("sorted");
  }

  stopTimer();
  const duration = (performance.now() - animationStart - pausedDuration) / 1000;
  logSort("selection", duration, getSpeed(), comparisonCount);
} 
