// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-comb.js
// Description: Comb Sort implementation for visualizer
//
// Capabilities:
// - Visually animates Comb Sort comparisons and swaps
// - Plays tone on compare and swap using height-based pitch
//
// Dependencies:
// - scripts.js (provides UI state, tone playback, and control helpers)
//
// Usage:
// - Called from scripts.js via combSort({ updateTimer, stopTimer, logSort })
//
// Version: 0.1.0
// Last Updated: 2025-05-01
// ================================================================

import {
  getBars,
  getArray,
  getSpeed,
  isSortPaused,
  isSortStopped,
  waitWhilePaused,
  playToneForBar
} from './scripts.js';

export const combSortMeta = {
  name: 'Comb Sort',
  paradigm:   'Exchange-based',
  worstCase:  'O(n²)',
  avgCase:    'O(n²)',
  bestCase:   'O(n)',
  extraSpace: 'O(1)',
  stable:     false,
  adaptive:   false
};

export async function combSort({ updateTimer, stopTimer, logSort }) {
  // grab bars as a real Array so .forEach works
  const bars = Array.from(getBars());
  const array = getArray();
  const shrinkFactor = 1.3;
  let gap = bars.length;
  let swapped = true;
  let comparisonCount = 0;

  const animationStart = performance.now();
  let pausedDuration = 0, pauseStart = 0;

  while ((gap > 1 || swapped) && !isSortStopped()) {
    if (isSortPaused()) {
      pauseStart = performance.now();
      await waitWhilePaused();
      pausedDuration += performance.now() - pauseStart;
    }

    gap = Math.max(1, Math.floor(gap / shrinkFactor));
    swapped = false;

    for (let i = 0; i + gap < bars.length && !isSortStopped(); i++) {
      if (isSortPaused()) {
        pauseStart = performance.now();
        await waitWhilePaused();
        pausedDuration += performance.now() - pauseStart;
      }

      bars[i].classList.add('active');
      bars[i + gap].classList.add('active');

      comparisonCount++;
      document.getElementById('comparison-count').textContent =
        `🔍 Comparisons: ${comparisonCount}`;
      playToneForBar(array[i], 'compare');

      if (array[i] > array[i + gap]) {
        [array[i], array[i + gap]] = [array[i + gap], array[i]];
        bars[i].style.height = `${array[i]}px`;
        bars[i + gap].style.height = `${array[i + gap]}px`;
        playToneForBar(array[i], 'swap');
        swapped = true;
      }

      await new Promise(r => setTimeout(r, 101 - getSpeed()));
      bars[i].classList.remove('active');
      bars[i + gap].classList.remove('active');
    }
  }

  // mark every bar as sorted (turns them green)
  bars.forEach(bar => bar.classList.add('sorted'));

  // stop the timer and log the result
  stopTimer();
  const duration = (performance.now() - animationStart - pausedDuration) / 1000;
  logSort('comb', duration, getSpeed(), comparisonCount);
}
