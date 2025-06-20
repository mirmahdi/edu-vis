// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-merge.js
// Description: Merge Sort implementation with visual and audio feedback
//
// Capabilities:
// - Recursively divides and merges the array
// - Animates bar height changes during merge
// - Plays tone for each overwrite (as a 'swap')
//
// Dependencies:
// - scripts.js (UI state, timing, playback)
//
// Usage:
// - Called from scripts.js as mergeSort({ updateTimer, stopTimer, logSort })
//
// Version: 0.1.1
// Last Updated: 2025-05-01
// ================================================================

import {
  getBars, getArray, getSpeed,
  isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

export const mergeSortMeta = {
  name: 'Merge Sort',
  paradigm:   'Divide-&-Conquer',
  worstCase:  'O(n log n)',
  avgCase:    'O(n log n)',
  bestCase:   'O(n log n)',
  extraSpace: 'O(n)',
  stable:     true,
  adaptive:   false
};

export async function mergeSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();
  const array = getArray();
  const n = array.length;
  let comparisonCount = 0;

  const animationStart = performance.now();
  let pausedDuration = 0;
  let pauseStart = 0;

  async function merge(start, mid, end) {
    let left = array.slice(start, mid + 1);
    let right = array.slice(mid + 1, end + 1);
    let k = start;
    let i = 0, j = 0;

    while (i < left.length && j < right.length && !isSortStopped()) {
      if (isSortPaused()) {
        pauseStart = performance.now();
        await waitWhilePaused();
        pausedDuration += performance.now() - pauseStart;
      }

      comparisonCount++;
      document.getElementById("comparison-count").textContent = `🔍 Comparisons: ${comparisonCount}`;
      playToneForBar(array[k], "compare");

      if (left[i] <= right[j]) {
        array[k] = left[i];
        bars[k].style.height = `${left[i]}px`;
        playToneForBar(array[k], "swap");
        i++;
      } else {
        array[k] = right[j];
        bars[k].style.height = `${right[j]}px`;
        playToneForBar(array[k], "swap");
        j++;
      }
      await new Promise(r => setTimeout(r, 101 - getSpeed()));
      k++;
    }

    while (i < left.length && !isSortStopped()) {
      array[k] = left[i];
      bars[k].style.height = `${left[i]}px`;
      playToneForBar(array[k], "swap");
      await new Promise(r => setTimeout(r, 101 - getSpeed()));
      i++; k++;
    }

    while (j < right.length && !isSortStopped()) {
      array[k] = right[j];
      bars[k].style.height = `${right[j]}px`;
      playToneForBar(array[k], "swap");
      await new Promise(r => setTimeout(r, 101 - getSpeed()));
      j++; k++;
    }
  }

  async function mergeSortRecursive(start, end) {
    if (start >= end || isSortStopped()) return;
    const mid = Math.floor((start + end) / 2);
    await mergeSortRecursive(start, mid);
    await mergeSortRecursive(mid + 1, end);
    await merge(start, mid, end);
  }

  await mergeSortRecursive(0, n - 1);

  for (let i = 0; i < bars.length; i++) {
    bars[i].classList.add("sorted");
  }

  stopTimer();
  const duration = (performance.now() - animationStart - pausedDuration) / 1000;
  logSort("merge", duration, getSpeed(), comparisonCount);
} 
