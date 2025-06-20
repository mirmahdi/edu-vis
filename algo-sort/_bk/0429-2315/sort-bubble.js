// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-bubble.js
// Description: Bubble Sort implementation for visualizer
//
// Capabilities:
// - Visually animates Bubble Sort with colored bars
// - Plays comparison and swap tones based on bar height
// - Integrates with controller module via shared state/functions
//
// Dependencies:
// - scripts.js (for shared UI, control, and audio helpers)
//
// Usage:
// - Called from scripts.js using bubbleSort({ updateTimer, stopTimer, logSort })
//
// Version: 0.1.0
// Last Updated: 2025-04-29
// ================================================================

import {
  getBars, getArray, getSpeed, isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

// Main Bubble Sort logic with audio-visual feedback
export async function bubbleSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();       // DOM bars
  const array = getArray();     // Internal value array
  const n = bars.length;
  let comparisonCount = 0;

  for (let i = 0; i < n - 1 && !isSortStopped(); i++) {
    for (let j = 0; j < n - i - 1 && !isSortStopped(); j++) {
      if (isSortPaused()) await waitWhilePaused();

      // Highlight the compared bars
      bars[j].classList.add("active");
      bars[j + 1].classList.add("active");

      // Update comparison counter
      comparisonCount++;
      document.getElementById("comparison-count").textContent = `🔍 Comparisons: ${comparisonCount}`;

      // Play sound for compare
      playToneForBar(array[j], "compare");

      // Swap if needed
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

  // Finalize
  stopTimer();
  const duration = (performance.now() - performance.timing.navigationStart) / 1000;
  logSort("bubble", duration, getSpeed(), comparisonCount);
} 
