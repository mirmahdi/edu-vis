// ===========================
// scripts.js — Main Control Logic
// ===========================

import { bubbleSort } from './sort-bubble.js';
import { selectionSort } from './sort-selection.js';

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

const timerDisplay = document.getElementById("timer");
const comparisonDisplay = document.getElementById("comparison-count");

const runBtn = document.getElementById("toggle-run");
const shuffleBtn = document.getElementById("toggle-shuffle");
const voiceBtn = document.getElementById("voice");

let array = [];
let bars;
let interval;
let isRunning = false;
let isPaused = false;
let isStopped = false;
let isSoundOn = true;

let animationStart = 0;
let pauseStart = 0;
let pausedDuration = 0;
let comparisonCount = 0;

const sortRecords = {
  bubble: null,
  selection: null
};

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
  gain.gain.value = 0.05;
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.05);
}

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function updateSliderDisplays() {
  thicknessValue.textContent = thicknessInput.value;
  sizeValue.textContent = sizeInput.value;
  speedValue.textContent = speedInput.value;
  baseSpeedValue.textContent = baseSpeedInput.value;
}

function updateTimer() {
  const now = performance.now();
  const elapsed = now - animationStart - pausedDuration;
  timerDisplay.textContent = `⏱ Time: ${(elapsed / 1000).toFixed(2)}s`;
}

function createBars(size, thickness) {
  container.innerHTML = "";
  array = Array.from({ length: size }, () => Math.floor(Math.random() * 300) + 20);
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
  sortRecords[name] = { raw: duration, speed, comparisons };
  updateRecordDisplay();
}

function updateRecordDisplay() {
  const base = parseFloat(baseSpeedInput.value);
  for (const algo in sortRecords) {
    const span = document.getElementById(`record-${algo}`);
    const record = sortRecords[algo];
    if (!record) span.textContent = "—";
    else {
      const normalized = (record.raw * record.speed) / base;
      span.textContent = `${normalized.toFixed(2)}s (raw: ${record.raw.toFixed(2)}s, 🔍 ${record.comparisons})`;
    }
  }
}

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
  updateRecordDisplay();
};

runBtn.onclick = () => {
  if (!isRunning && !isPaused) {
    isStopped = false;
    isRunning = true;
    isPaused = false;
    runBtn.textContent = "⏸️";
		runBtn.title = "Pause";
    shuffleBtn.textContent = "⏹️";
    resetBars();
    animationStart = performance.now();
    pausedDuration = 0;
    comparisonCount = 0;
    document.getElementById("comparison-count").textContent = `🔍 Comparisons: 0`;
    interval = setInterval(updateTimer, 50);
    const algo = algorithmSelect.value;
    if (algo === "bubble") bubbleSort({ updateTimer, stopTimer, logSort });
    else if (algo === "selection") selectionSort({ updateTimer, stopTimer, logSort });
  } else {
    isPaused = !isPaused;
    runBtn.textContent = isPaused ? "▶️" : "⏸️";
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
  if (!isRunning) {
    createBars(sizeInput.value, thicknessInput.value);
    runBtn.disabled = false;
  } else {
    isStopped = true;
    isRunning = false;
    isPaused = false;
    stopTimer();
    runBtn.textContent = "▶️";
    shuffleBtn.textContent = "🔀";
  }
};

voiceBtn.onclick = () => {
  isSoundOn = !isSoundOn;
  voiceBtn.textContent = isSoundOn ? "🔊" : "🔇";
  voiceBtn.classList.toggle("sound-on", isSoundOn);
  voiceBtn.classList.toggle("sound-off", !isSoundOn);
};

window.onload = () => {
  updateSliderDisplays();
  createBars(sizeInput.value, thicknessInput.value);
  updateRecordDisplay();
};
