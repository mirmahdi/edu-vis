// sort-bubble.js
import {
  getBars, getArray, getSpeed, isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

export async function bubbleSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();
  const array = getArray();
  const n = bars.length;
  let comparisonCount = 0;

  for (let i = 0; i < n - 1 && !isSortStopped(); i++) {
    for (let j = 0; j < n - i - 1 && !isSortStopped(); j++) {
      if (isSortPaused()) await waitWhilePaused();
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
  const duration = (performance.now() - performance.timing.navigationStart) / 1000;
  logSort("bubble", duration, getSpeed(), comparisonCount);
}