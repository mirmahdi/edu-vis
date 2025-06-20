// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-cocktail.js
// Description: Cocktail Sort (bidirectional bubble) implementation
//
// Capabilities:
// - Visually animates Cocktail Sort forward and backward passes
// - Plays tones on compare vs. swap based on bar height
//
// Dependencies:
// - scripts.js (provides UI state, tone playback, and control helpers)
//
// Usage:
// - Called from scripts.js via cocktailSort({ updateTimer, stopTimer, logSort })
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

export const cocktailSortMeta = {
  name: 'Cocktail Sort',
  paradigm:   'Exchange-based',
  worstCase:  'O(n²)',
  avgCase:    'O(n²)',
  bestCase:   'O(n)',
  extraSpace: 'O(1)',
  stable:     true,
  adaptive:   true
};

export async function cocktailSort({ updateTimer, stopTimer, logSort }) {
  // grab bars as a real Array so .forEach works
  const bars = Array.from(getBars());
  const array = getArray();
  const n = bars.length;
  let start = 0, end = n - 1;
  let swapped = true;
  let comparisonCount = 0;

  const animationStart = performance.now();
  let pausedDuration = 0, pauseStart = 0;
  const delay = () => new Promise(r => setTimeout(r, 101 - getSpeed()));

  while (swapped && !isSortStopped()) {
    swapped = false;

    // → forward pass
    for (let i = start; i < end && !isSortStopped(); i++) {
      // handle pause
      if (isSortPaused()) {
        pauseStart = performance.now();
        await waitWhilePaused();
        pausedDuration += performance.now() - pauseStart;
      }

      bars[i].classList.add('active');
      bars[i + 1].classList.add('active');

      comparisonCount++;
      document.getElementById('comparison-count').textContent =
        `🔍 Comparisons: ${comparisonCount}`;
      playToneForBar(array[i], 'compare');

      if (array[i] > array[i + 1]) {
        [array[i], array[i + 1]] = [array[i + 1], array[i]];
        bars[i].style.height = `${array[i]}px`;
        bars[i + 1].style.height = `${array[i + 1]}px`;
        playToneForBar(array[i], 'swap');
        swapped = true;
      }

      await delay();
      bars[i].classList.remove('active');
      bars[i + 1].classList.remove('active');
    }

    if (!swapped) break;
    swapped = false;
    end--;

    // ← backward pass
    for (let i = end; i > start && !isSortStopped(); i--) {
      if (isSortPaused()) {
        pauseStart = performance.now();
        await waitWhilePaused();
        pausedDuration += performance.now() - pauseStart;
      }

      bars[i].classList.add('active');
      bars[i - 1].classList.add('active');

      comparisonCount++;
      document.getElementById('comparison-count').textContent =
        `🔍 Comparisons: ${comparisonCount}`;
      playToneForBar(array[i], 'compare');

      if (array[i] < array[i - 1]) {
        [array[i], array[i - 1]] = [array[i - 1], array[i]];
        bars[i].style.height = `${array[i]}px`;
        bars[i - 1].style.height = `${array[i - 1]}px`;
        playToneForBar(array[i], 'swap');
        swapped = true;
      }

      await delay();
      bars[i].classList.remove('active');
      bars[i - 1].classList.remove('active');
    }

    start++;
  }

  // mark every bar sorted (turns them green)
  bars.forEach(bar => bar.classList.add('sorted'));

  // stop the timer and log the result
  stopTimer();
  const duration = (performance.now() - animationStart - pausedDuration) / 1000;
  logSort('cocktail', duration, getSpeed(), comparisonCount);
}
