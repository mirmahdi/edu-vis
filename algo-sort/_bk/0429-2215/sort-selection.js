// sort-selection.js
import {
  getBars, getArray, getSpeed, isSortPaused, isSortStopped,
  waitWhilePaused, playToneForBar
} from './scripts.js';

export async function selectionSort({ updateTimer, stopTimer, logSort }) {
  const bars = getBars();
  const array = getArray();
  const n = bars.length;
  let comparisonCount = 0;

  for (let i = 0; i < n && !isSortStopped(); i++) {
    let min = i;
    bars[min].classList.add("active");
    for (let j = i + 1; j < n && !isSortStopped(); j++) {
      if (isSortPaused()) await waitWhilePaused();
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
  const duration = (performance.now() - performance.timing.navigationStart) / 1000;
  logSort("selection", duration, getSpeed(), comparisonCount);
}
