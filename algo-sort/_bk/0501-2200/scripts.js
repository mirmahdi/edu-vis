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
// Version: 1.1.0
// Last Updated: 2025-05-01
// ================================================================

import { bubbleSort } from './sort-bubble.js';
import { selectionSort } from './sort-selection.js';
import { insertionSort } from './sort-insertion.js';
import { mergeSort } from './sort-merge.js';
import { quickSort } from './sort-quick.js';
import { heapSort } from './sort-heap.js';
import { shellSort } from './sort-shell.js';
import { countingSort } from './sort-counting.js';
import { radixSort } from './sort-radix.js';
import { bucketSort } from './sort-bucket.js';
import { combSort }  from './sort-comb.js';
import { gnomeSort }   from './sort-gnome.js';
import { cocktailSort } from './sort-cocktail.js';

// === DOM Elements ===
const container = document.getElementById("bar-container");
const sizeInput = document.getElementById("size");
const thicknessInput = document.getElementById("thickness");
const speedInput = document.getElementById("speed");
const algorithmSelect = document.getElementById("algorithm");
const baseSpeedInput = document.getElementById("base-speed");

const thicknessValue = document.getElementById("thickness-value");
const sizeValue = document.getElementById("size-value");
const speedValue = document.getElementById("speed-value");
const baseSpeedValue = document.getElementById("base-speed-value");
const volumeInput = document.getElementById("volume");

const timerDisplay = document.getElementById("timer");
const comparisonDisplay = document.getElementById("comparison-count");

const runBtn = document.getElementById("toggle-run");
const shuffleBtn = document.getElementById("toggle-shuffle");
const voiceBtn = document.getElementById("voice");

// === State ===
let array = [];
let bars;
let interval;
let isRunning = false;
let isPaused = false;
let isStopped = false;
let isSoundOn = true;
let stoppedByUser = false; // ✅ NEW

let animationStart = 0;
let pauseStart = 0;
let pausedDuration = 0;
let comparisonCount = 0;

const sortRecords = {
  bubble: null,
  selection: null,
  insertion: null,
  merge: null,
  quick: null,
  heap: null,
  shell: null,
  counting: null,
  radix: null,
  bucket: null,
	comb: null,
	gnome: null,
	cocktail: null
};

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// === Button Display Functions ===
function updateRunButtonIcon() {
  if (isRunning && isPaused) {
    runBtn.textContent = "▶️";
    runBtn.title = "Resume";
  } else if (isRunning) {
    runBtn.textContent = "⏸️";
    runBtn.title = "Pause";
  } else {
    runBtn.textContent = "▶️";
    runBtn.title = "Start";
  }
}

function updateShuffleButtonIcon() {
  if (isRunning) {
    shuffleBtn.textContent = "⏹️";
    shuffleBtn.title = "Stop";
  } else if (stoppedByUser) {
    shuffleBtn.textContent = "🔄";
    shuffleBtn.title = "Reset";
  } else {
    shuffleBtn.textContent = "🔀";
    shuffleBtn.title = "Shuffle";
  }
}

function updateVoiceButtonIcon() {
  voiceBtn.textContent = isSoundOn ? "🔊" : "🔇";
  voiceBtn.title = isSoundOn ? "Sound On" : "Sound Off";
  voiceBtn.classList.toggle("sound-on", isSoundOn);
  voiceBtn.classList.toggle("sound-off", !isSoundOn);
}

// === Exported Helpers ===
export function getBars() { return bars; }
export function getArray() { return array; }
export function getSpeed() { return parseFloat(speedInput.value); }
export function isSortPaused() { return isPaused; }
export function isSortStopped() { return isStopped; }
export function waitWhilePaused() {
  return new Promise(resolve => {
    const check = () => (!isPaused ? resolve() : setTimeout(check, 100));
    check();
  });
}
export function playToneForBar(height, type) {
  if (!isSoundOn) return;
  const freq = 200 + ((height - 20) / 300) * 800;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type === "swap" ? "triangle" : "sine";
  osc.frequency.value = freq;
	gain.gain.value = volumeInput.value / 100;
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.05);
}

// === Utilities ===
function updateSliderDisplays() {
  thicknessValue.textContent = thicknessInput.value;
  sizeValue.textContent = sizeInput.value;
  speedValue.textContent = speedInput.value;
  baseSpeedValue.textContent = baseSpeedInput.value;
	volumeInput.title = `Volume: ${volumeInput.value}`;
}

function updateTimer() {
  const now = performance.now();
  const elapsed = now - animationStart - pausedDuration;
  timerDisplay.textContent = `⏱ Time: ${(elapsed / 1000).toFixed(2)}s`;
}

function createBars(size, thickness) {
  container.innerHTML = "";
  array = Array.from({ length: size }, () => Math.floor(Math.random() * 300 + 20));
  for (let val of array) {
    const bar = document.createElement("div");
    bar.classList.add("bar");
    bar.style.height = `${val}px`;
    bar.style.width = `${thickness}px`;
    container.appendChild(bar);
  }
  bars = container.children;
}

function resetBars() {
  for (let bar of bars) bar.classList.remove("active", "sorted");
}

function stopTimer() {
  clearInterval(interval);
  updateTimer();
}

function logSort(name, duration, speed, comparisons) {
  sortRecords[name] = { raw: duration, speed, comparisons }; // ✅ store it
  const base = parseFloat(baseSpeedInput.value);
  const normalized = (duration * speed) / base;
  const span = document.getElementById(`record-${name}`);
  span.textContent = `${normalized.toFixed(2)}s (raw: ${duration.toFixed(2)}s, 🔍 ${comparisons})`;
}

// === Sort Dispatcher ===
const sortMap = {
  bubble: bubbleSort,
  selection: selectionSort,
  insertion: insertionSort,
  merge: mergeSort,
  quick: quickSort,
  heap: heapSort,
  shell: shellSort,
  counting: countingSort,
  radix: radixSort,
  bucket: bucketSort,
  comb: combSort,
	gnome: gnomeSort,
	cocktail:  cocktailSort
};

// === Event Handlers ===
runBtn.onclick = () => {
  if (!isRunning) {
    isRunning = true;
    isPaused = false;
    isStopped = false;
    stoppedByUser = false;
    animationStart = performance.now();
    pausedDuration = 0;
    comparisonCount = 0;
    comparisonDisplay.textContent = `🔍 Comparisons: 0`;
    resetBars();
    updateRunButtonIcon();
    updateShuffleButtonIcon();
    interval = setInterval(updateTimer, 50);
    const algo = algorithmSelect.value;
    const sortFn = sortMap[algo];
    if (sortFn) sortFn({ updateTimer, stopTimer, logSort });
  } else {
    isPaused = !isPaused;
    updateRunButtonIcon();
    if (!isPaused) {
      const pauseEnd = performance.now();
      pausedDuration += pauseEnd - pauseStart;
      interval = setInterval(updateTimer, 50);
    } else {
      pauseStart = performance.now();
      clearInterval(interval);
    }
  }
};

shuffleBtn.onclick = () => {
  if (isRunning) {
    isStopped = true;
    isRunning = false;
    isPaused = false;
    stoppedByUser = true; // ✅ Stop → Reset mode
    stopTimer();
    runBtn.disabled = true;
    updateRunButtonIcon();
    updateShuffleButtonIcon();
  } else if (stoppedByUser) {
    createBars(sizeInput.value, thicknessInput.value); // ✅ Reset
    runBtn.disabled = false;
    stoppedByUser = false;
    updateShuffleButtonIcon();
  } else {
    createBars(sizeInput.value, thicknessInput.value); // ✅ Initial shuffle
  }
};

voiceBtn.onclick = () => {
  isSoundOn = !isSoundOn;
  updateVoiceButtonIcon();
};

// === Sliders ===
thicknessInput.oninput = () => {
  updateSliderDisplays();
  const maxSize = Math.floor((container.offsetWidth - 20) / thicknessInput.value);
  sizeInput.value = Math.min(sizeInput.value, maxSize);
  createBars(sizeInput.value, thicknessInput.value);
};

sizeInput.oninput = () => {
  updateSliderDisplays();
  createBars(sizeInput.value, thicknessInput.value);
};

speedInput.oninput = updateSliderDisplays;

baseSpeedInput.oninput = () => {
  updateSliderDisplays();
  for (const key in sortRecords) {
    const record = sortRecords[key];
    if (record) logSort(key, record.raw, record.speed, record.comparisons);
  }
};

// === Init ===
window.onload = () => {
  updateSliderDisplays();
  createBars(sizeInput.value, thicknessInput.value);
  updateRunButtonIcon();
  updateShuffleButtonIcon();
  updateVoiceButtonIcon();
};
