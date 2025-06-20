// ================================================================
// Project: Visual Learning Tools
// Module/File: sort-radix.js
// Description: Radix Sort implementation (LSD, base-10)
//
// Capabilities:
// - Digit-wise stable sorting using Counting Sort logic
// - Repeatedly buckets elements by digit position
//
// Assumptions:
// - Only supports non-negative integers
//
// Dependencies:
// - scripts.js (for visual/audio helpers and timing)
//
// Usage:
// - Called from scripts.js via radixSort({ updateTimer, stopTimer, logSort })
//
// Version: 0.1.0
// Last Updated: 2025-04-29
// ================================================================

import {
  getBars, getArray, getSpeed,
  isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

export async function radixSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();
  const array = getArray();
  const n = array.length;
  let comparisonCount = 0;

  const getMax = arr => Math.max(...arr);

  function getDigit(num, place) {
    return Math.floor(num / Math.pow(10, place)) % 10;
  }

  function getDigitCount(num) {
    return Math.floor(Math.log10(num)) + 1;
  }

  const maxDigits = getDigitCount(getMax(array));

  for (let d = 0; d < maxDigits && !isSortStopped(); d++) {
    const buckets = Array.from({ length: 10 }, () => []);

    // Distribute into buckets by current digit
    for (let i = 0; i < n; i++) {
      const digit = getDigit(array[i], d);
      buckets[digit].push(array[i]);
      comparisonCount++;
      document.getElementById("comparison-count").textContent = `🔍 Comparisons: ${comparisonCount}`;
      playToneForBar(array[i], "compare");
      await new Promise(r => setTimeout(r, 101 - getSpeed()));
    }

    // Rebuild array and update bars
    let index = 0;
    for (const bucket of buckets) {
      for (const value of bucket) {
        array[index] = value;
        bars[index].style.height = `${value}px`;
        playToneForBar(value, "swap");
        await new Promise(r => setTimeout(r, 101 - getSpeed()));
        index++;
      }
    }
  }

  for (let i = 0; i < n; i++) {
    bars[i].classList.add("sorted");
  }

  stopTimer();
  const duration = (performance.now() - performance.timing.navigationStart) / 1000;
  logSort("radix", duration, getSpeed(), comparisonCount);
} 
