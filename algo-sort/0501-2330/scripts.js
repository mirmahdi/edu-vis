// ================================================================
// Project: Visual Learning Tools
// Module/File: scripts.js
// Description: Main control logic for the sorting algorithm visualizer.
//
// Capabilities:
// - Routes user input to sorting modules
// - Manages play/pause/resume/shuffle/reset
// - Displays timing, comparisons, and bar visuals
//
// Dependencies:
// - All sort modules (imported below)
//
// Version: 1.2.7
// Last Updated: 2025-05-05
// ================================================================

// ——————————————
// Imports (include each sort’s metadata)
// ——————————————
import { bubbleSort,    bubbleSortMeta    } from './sort-bubble.js';
import { selectionSort, selectionSortMeta } from './sort-selection.js';
import { insertionSort, insertionSortMeta } from './sort-insertion.js';
import { mergeSort,     mergeSortMeta     } from './sort-merge.js';
import { quickSort,     quickSortMeta     } from './sort-quick.js';
import { heapSort,      heapSortMeta      } from './sort-heap.js';
import { shellSort,     shellSortMeta     } from './sort-shell.js';
import { countingSort,  countingSortMeta  } from './sort-counting.js';
import { radixSort,     radixSortMeta     } from './sort-radix.js';
import { bucketSort,    bucketSortMeta    } from './sort-bucket.js';
import { combSort,      combSortMeta      } from './sort-comb.js';
import { gnomeSort,     gnomeSortMeta     } from './sort-gnome.js';
import { cocktailSort,  cocktailSortMeta  } from './sort-cocktail.js';

// ——————————————
// DOM References
// ——————————————
const container         = document.getElementById("bar-container");
const sizeInput         = document.getElementById("size");
const thicknessInput    = document.getElementById("thickness");
const speedInput        = document.getElementById("speed");
const algorithmSelect   = document.getElementById("algorithm");
const baseSpeedInput    = document.getElementById("base-speed");
const thicknessValue    = document.getElementById("thickness-value");
const sizeValue         = document.getElementById("size-value");
const speedValue        = document.getElementById("speed-value");
const baseSpeedValue    = document.getElementById("base-speed-value");
const volumeInput       = document.getElementById("volume");
const timerDisplay      = document.getElementById("timer");
const comparisonDisplay = document.getElementById("comparison-count");
const runBtn            = document.getElementById("toggle-run");
const shuffleBtn        = document.getElementById("toggle-shuffle");
const voiceBtn          = document.getElementById("voice");

// ——————————————
// State
// ——————————————
let array             = [];
let bars;
let interval;
let isRunning         = false;
let isPaused          = false;
let isStopped         = false;
let stoppedByUser     = false;
let animationStart    = 0;
let pauseStart        = 0;
let pausedDuration    = 0;
let comparisonCount   = 0;
const sortRecords     = {
  bubble: null, selection: null, insertion: null,
  merge: null, quick: null, heap: null,
  shell: null, counting: null, radix: null,
  bucket: null, comb: null, gnome: null, cocktail: null
};

// ——————————————
// AudioContext (lazy initialization)
// ——————————————
let audioCtx;

// ——————————————
// Exported Helpers (for sort modules)
// ——————————————
export function getBars()      { return bars; }
export function getArray()     { return array; }
export function getSpeed()     { return parseFloat(speedInput.value); }
export function isSortPaused() { return isPaused; }
export function isSortStopped(){ return isStopped; }
export async function waitWhilePaused() {
  return new Promise(r => {
    (function check() {
      if (!isPaused) r();
      else setTimeout(check, 50);
    })();
  });
}
export function playToneForBar(height, type) {
  if (!voiceBtn.classList.contains("sound-on")) return;
  // ensure audioCtx exists
  if (!audioCtx) return;
  const freq = 200 + ((height - 20) / 300) * 800;
  const osc  = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = (type === "swap" ? "triangle" : "sine");
  osc.frequency.value = freq;
  gain.gain.value     = volumeInput.value / volumeInput.max;
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.05);
}

// ——————————————
// Utilities
// ——————————————
function updateSliderDisplays() {
  thicknessValue.textContent = thicknessInput.value;
  sizeValue.textContent      = sizeInput.value;
  speedValue.textContent     = speedInput.value;
  baseSpeedValue.textContent = baseSpeedInput.value;
  volumeInput.title          = `Volume: ${volumeInput.value}`;
}
function updateTimer() {
  const now     = performance.now();
  const elapsed = (now - animationStart - pausedDuration) / 1000;
  timerDisplay.textContent = `⏱ Time: ${elapsed.toFixed(2)}s`;
}
function createBars(size, thickness) {
  container.innerHTML = "";
  array = Array.from({ length: size }, () => Math.floor(Math.random() * 300 + 20));
  for (let val of array) {
    const bar = document.createElement("div");
    bar.classList.add("bar");
    bar.style.height = `${val}px`;
    bar.style.width  = `${thickness}px`;
    container.appendChild(bar);
  }
  bars = container.children;
  comparisonDisplay.textContent = `🔍 Comparisons: 0`;
  timerDisplay.textContent      = `⏱ Time: 0.00s`;
}
function resetBars() {
  for (let b of bars) b.classList.remove("active", "sorted");
}
function stopTimer() {
  clearInterval(interval);
  updateTimer();
}
function logSort(name, duration) {
  const span = document.getElementById(`record-${name}`);
  if (span) span.textContent = `${duration.toFixed(2)}s`;
  sortRecords[name] = { raw: duration };
}

// ——————————————
// Sort Dispatcher & Metadata Map
// ——————————————
const sortMap = {
  bubble:    bubbleSort,
  selection: selectionSort,
  insertion: insertionSort,
  merge:     mergeSort,
  quick:     quickSort,
  heap:      heapSort,
  shell:     shellSort,
  counting:  countingSort,
  radix:     radixSort,
  bucket:    bucketSort,
  comb:      combSort,
  gnome:     gnomeSort,
  cocktail:  cocktailSort
};

// ← **INSERTION #1**: metadata map
const metaMap = {
  bubble:    bubbleSortMeta,
  selection: selectionSortMeta,
  insertion: insertionSortMeta,
  merge:     mergeSortMeta,
  quick:     quickSortMeta,
  heap:      heapSortMeta,
  shell:     shellSortMeta,
  counting:  countingSortMeta,
  radix:     radixSortMeta,
  bucket:    bucketSortMeta,
  comb:      combSortMeta,
  gnome:     gnomeSortMeta,
  cocktail:  cocktailSortMeta
};

// ——————————————
// Event Handlers
// ——————————————
thicknessInput.oninput = () => updateSliderDisplays();
sizeInput.oninput      = () => { updateSliderDisplays(); createBars(sizeInput.value, thicknessInput.value); };
speedInput.oninput     = () => updateSliderDisplays();
baseSpeedInput.oninput = () => {
  updateSliderDisplays();
  for (let key in sortRecords) {
    if (sortRecords[key]) logSort(key, sortRecords[key].raw);
  }
};
volumeInput.oninput    = () => updateSliderDisplays();

voiceBtn.onclick = () => {
  voiceBtn.classList.toggle("sound-on");
  voiceBtn.classList.toggle("sound-off");
  voiceBtn.textContent = voiceBtn.classList.contains("sound-on") ? "🔊" : "🔇";
};

// Shuffle / Stop toggle
shuffleBtn.onclick = () => {
  if (!isRunning) {
    createBars(sizeInput.value, thicknessInput.value);
    stoppedByUser = false;
  } else {
    isStopped = true;
  }
};

// Run / Pause / Resume toggle
runBtn.onclick = async () => {
  // ← **Lazy‐init AudioContext on first user gesture**
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    audioCtx.resume();
  }

  if (!isRunning) {
    isRunning = true;
    isPaused  = false;
    isStopped = false;
    stoppedByUser = false;
    animationStart  = performance.now();
    pausedDuration  = 0;
    comparisonCount = 0;
    resetBars();
    updateTimer();
    runBtn.textContent     = "⏸️";
    shuffleBtn.textContent = "⏹️";
    interval = setInterval(updateTimer, 50);

    const algo = algorithmSelect.value;
    await sortMap[algo]({ updateTimer, stopTimer, logSort });

    isRunning = false;
    runBtn.textContent     = "▶️";
    shuffleBtn.textContent = "🔀";
  } else if (!isPaused) {
    isPaused = true;
    runBtn.textContent = "▶️";
    clearInterval(interval);
  } else {
    isPaused = false;
    runBtn.textContent = "⏸️";
    interval = setInterval(updateTimer, 50);
  }
};

// ← **INSERTION #2**: metadata render listener
algorithmSelect.addEventListener("change", () => {
  const meta = metaMap[algorithmSelect.value];
  const info = document.getElementById("sort-info");
  if (!meta) {
    info.innerHTML = "";
    return;
  }
  info.innerHTML = `
    <ul style="margin:4px 0 0 16px; padding:0;">
      <li><strong>Paradigm:</strong> ${meta.paradigm}</li>
      <li><strong>Worst-case:</strong> ${meta.worstCase}</li>
      <li><strong>Average-case:</strong> ${meta.avgCase}</li>
      <li><strong>Best-case:</strong> ${meta.bestCase}</li>
      <li><strong>Extra Space:</strong> ${meta.extraSpace}</li>
      <li><strong>Stable:</strong> ${meta.stable ? "Yes" : "No"}</li>
      <li><strong>Adaptive:</strong> ${meta.adaptive ? "Yes" : "No"}</li>
    </ul>
  `;
});

// ——————————————
// Button‐icon helper functions
// ——————————————
function updateRunButtonIcon() {
  if (!isRunning) {
    runBtn.textContent = '▶️';
    runBtn.title       = 'Start';
  } else if (isRunning && !isPaused) {
    runBtn.textContent = '⏸️';
    runBtn.title       = 'Pause';
  } else {
    runBtn.textContent = '▶️';
    runBtn.title       = 'Resume';
  }
}

function updateShuffleButtonIcon() {
  if (!isRunning) {
    shuffleBtn.textContent = '🔀';
    shuffleBtn.title       = 'Shuffle';
  } else {
    shuffleBtn.textContent = '⏹️';
    shuffleBtn.title       = 'Stop';
  }
}

function updateVoiceButtonIcon() {
  const isOn = voiceBtn.classList.contains('sound-on');
  voiceBtn.textContent = isOn ? '🔊' : '🔇';
  voiceBtn.title       = isOn ? 'Sound On' : 'Sound Off';
}

// ——————————————
// Initialization
// ——————————————
window.onload = () => {
  updateSliderDisplays();
  createBars(sizeInput.value, thicknessInput.value);
  updateRunButtonIcon();
  updateShuffleButtonIcon();
  // show metadata for initially selected algorithm
  algorithmSelect.dispatchEvent(new Event("change"));
};
