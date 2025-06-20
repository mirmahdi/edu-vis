// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-gnome.js
// Description: Gnome Sort implementation for visualizer
//
// Capabilities:
// - Visually animates Gnome Sort comparisons and swaps
// - Plays tone on compare and swap using height-based pitch
//
// Dependencies:
// - scripts.js (provides UI state, tone playback, and control helpers)
//
// Usage:
// - Called from scripts.js via gnomeSort({ updateTimer, stopTimer, logSort })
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

export const gnomeSortMeta = {
  name: 'Gnome Sort',
  paradigm:   'Exchange-based',
  worstCase:  'O(n²)',
  avgCase:    'O(n²)',
  bestCase:   'O(n)',
  extraSpace: 'O(1)',
  stable:     true,
  adaptive:   true
};

export async function gnomeSort({ updateTimer, stopTimer, logSort }) {
  // grab bars as a real Array so .forEach works
  const bars = Array.from(getBars());
  const array = getArray();
  const n = bars.length;
  let comparisonCount = 0;

  const animationStart = performance.now();
  let pausedDuration = 0, pauseStart = 0;

  let pos = 0;
  const delay = () => new Promise(r => setTimeout(r, 101 - getSpeed()));

  while (pos < n && !isSortStopped()) {
    if (isSortPaused()) {
      pauseStart = performance.now();
      await waitWhilePaused();
      pausedDuration += performance.now() - pauseStart;
    }

    // highlight the two bars we're inspecting
    bars[pos].classList.add('active');
    if (pos > 0) bars[pos - 1].classList.add('active');

    // comparison
    comparisonCount++;
    document.getElementById('comparison-count').textContent =
      `🔍 Comparisons: ${comparisonCount}`;
    playToneForBar(array[pos], 'compare');
    await delay();

    if (pos === 0 || array[pos] >= array[pos - 1]) {
      // no swap needed
      bars[pos].classList.remove('active');
      if (pos > 0) bars[pos - 1].classList.remove('active');
      pos++;
    } else {
      // swap
      [array[pos], array[pos - 1]] = [array[pos - 1], array[pos]];
      bars[pos].style.height = `${array[pos]}px`;
      bars[pos - 1].style.height = `${array[pos - 1]}px`;
      playToneForBar(array[pos], 'swap');
      await delay();
      bars[pos].classList.remove('active');
      bars[pos - 1].classList.remove('active');
      pos--;
    }
  }

  // mark every bar as sorted (turns them green)
  bars.forEach(bar => bar.classList.add('sorted'));

  // stop the timer and log the result
  stopTimer();
  const duration = (performance.now() - animationStart - pausedDuration) / 1000;
  logSort('gnome', duration, getSpeed(), comparisonCount);
}
