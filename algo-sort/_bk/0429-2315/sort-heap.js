// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-heap.js
// Description: Heap Sort implementation for sorting visualizer
//
// Capabilities:
// - Builds a max heap from input array
// - Repeatedly extracts the max and maintains heap structure
// - Plays sound and animates swaps during sorting
//
// Dependencies:
// - scripts.js (provides shared UI/audio/timing helpers)
//
// Usage:
// - Called via heapSort({ updateTimer, stopTimer, logSort })
//
// Version: 0.1.0
// Last Updated: 2025-04-29
// ================================================================

import {
  getBars, getArray, getSpeed,
  isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

export async function heapSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();
  const array = getArray();
  let n = array.length;
  let comparisonCount = 0;

  async function heapify(n, i) {
    let largest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;

    if (isSortPaused()) await waitWhilePaused();
    if (isSortStopped()) return;

    if (left < n && array[left] > array[largest]) {
      largest = left;
    }
    if (right < n && array[right] > array[largest]) {
      largest = right;
    }

    comparisonCount++;
    document.getElementById("comparison-count").textContent = `🔍 Comparisons: ${comparisonCount}`;
    playToneForBar(array[i], "compare");

    if (largest !== i) {
      [array[i], array[largest]] = [array[largest], array[i]];
      bars[i].style.height = `${array[i]}px`;
      bars[largest].style.height = `${array[largest]}px`;
      playToneForBar(array[i], "swap");
      await new Promise(r => setTimeout(r, 101 - getSpeed()));
      await heapify(n, largest);
    }
  }

  // Build max heap
  for (let i = Math.floor(n / 2) - 1; i >= 0 && !isSortStopped(); i--) {
    await heapify(n, i);
  }

  // Extract elements one by one
  for (let i = n - 1; i > 0 && !isSortStopped(); i--) {
    [array[0], array[i]] = [array[i], array[0]];
    bars[0].style.height = `${array[0]}px`;
    bars[i].style.height = `${array[i]}px`;
    bars[i].classList.add("sorted");
    playToneForBar(array[i], "swap");
    await new Promise(r => setTimeout(r, 101 - getSpeed()));
    await heapify(i, 0);
  }

  // Final bar is also sorted
  bars[0].classList.add("sorted");

  stopTimer();
  const duration = (performance.now() - performance.timing.navigationStart) / 1000;
  logSort("heap", duration, getSpeed(), comparisonCount);
} 
