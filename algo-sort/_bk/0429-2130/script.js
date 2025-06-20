// ===========================
// script.js — Final Version + Comparison Counter + Clean Icons
// ===========================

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

// ======= AUDIO CONTEXT & QUEUE =======
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let soundQueue = [];
let lastPlayedTime = 0;
const soundInterval = 60;

function heightToFrequency(height) {
  const min = 20, max = 320;
  return 200 + ((height - min) / (max - min)) * (1000 - 200);
}

function playBarTone(height, type = "compare") {
  if (!isSoundOn) return;
  if (soundQueue.length > 10) soundQueue.shift();
  const freq = heightToFrequency(height);
  const waveform = type === "swap" ? "triangle" : "sine";
  soundQueue.push({ freq, waveform });
}

setInterval(() => {
  if (!isSoundOn || isPaused || isStopped || soundQueue.length === 0) return;
  const now = performance.now();
  if (now - lastPlayedTime >= soundInterval) {
    const { freq, waveform } = soundQueue.shift();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = waveform;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
    lastPlayedTime = now;
  }
}, 10);

// ========== UI / TIMER ==========
function sleep(ms) {
  return new Promise(res => setTimeout(res, ms));
}

function updateSliderDisplays() {
  thicknessValue.textContent = thicknessInput.value;
  sizeValue.textContent = sizeInput.value;
  speedValue.textContent = speedInput.value;
  baseSpeedValue.textContent = baseSpeedInput.value;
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

function updateTimer() {
  const now = performance.now();
  const elapsed = now - animationStart - pausedDuration;
  timerDisplay.textContent = `⏱ Time: ${(elapsed / 1000).toFixed(2)}s`;
}

function startTimer() {
  animationStart = performance.now();
  pausedDuration = 0;
  comparisonCount = 0;
  comparisonDisplay.textContent = `🔍 Comparisons: 0`;
  interval = setInterval(updateTimer, 50);
}

function stopTimer() {
  clearInterval(interval);
  updateTimer();
}

function waitWhilePaused() {
  return new Promise(resolve => {
    const check = () => {
      if (!isPaused) resolve();
      else setTimeout(check, 100);
    };
    check();
  });
}

function logSort(name, duration, speed) {
  sortRecords[name] = { raw: duration, speed, comparisons: comparisonCount };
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

// ========== Sorting Algorithms ==========
async function bubbleSort() {
  startTimer();
  const n = bars.length;
  for (let i = 0; i < n - 1 && !isStopped; i++) {
    for (let j = 0; j < n - i - 1 && !isStopped; j++) {
      if (isPaused) await waitWhilePaused();
      bars[j].classList.add("active");
      bars[j + 1].classList.add("active");
      comparisonCount++;
      comparisonDisplay.textContent = `🔍 Comparisons: ${comparisonCount}`;
      playBarTone(array[j], "compare");
      if (array[j] > array[j + 1]) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        bars[j].style.height = `${array[j]}px`;
        bars[j + 1].style.height = `${array[j + 1]}px`;
        playBarTone(array[j], "swap");
      }
      await sleep(101 - speedInput.value);
      bars[j].classList.remove("active");
      bars[j + 1].classList.remove("active");
    }
    bars[n - i - 1].classList.add("sorted");
  }
  bars[0].classList.add("sorted");
  stopTimer();
  if (!isStopped) {
    const t = (performance.now() - animationStart - pausedDuration) / 1000;
    logSort("bubble", t, parseFloat(speedInput.value));
  }
  isRunning = false;
  runBtn.textContent = "►";
  shuffleBtn.textContent = "🔀";
  runBtn.disabled = true;
}

async function selectionSort() {
  startTimer();
  const n = bars.length;
  for (let i = 0; i < n && !isStopped; i++) {
    let min = i;
    bars[min].classList.add("active");
    for (let j = i + 1; j < n && !isStopped; j++) {
      if (isPaused) await waitWhilePaused();
      bars[j].classList.add("active");
      comparisonCount++;
      comparisonDisplay.textContent = `🔍 Comparisons: ${comparisonCount}`;
      playBarTone(array[j], "compare");
      await sleep(101 - speedInput.value);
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
      playBarTone(array[i], "swap");
    }
    bars[min].classList.remove("active");
    bars[i].classList.add("sorted");
  }
  stopTimer();
  if (!isStopped) {
    const t = (performance.now() - animationStart - pausedDuration) / 1000;
    logSort("selection", t, parseFloat(speedInput.value));
  }
  isRunning = false;
  runBtn.textContent = "►";
  shuffleBtn.textContent = "🔀";
  runBtn.disabled = true;
}

// ========== Button Logic ==========
runBtn.onclick = () => {
  if (!isRunning && !isPaused) {
    isStopped = false;
    isRunning = true;
    runBtn.textContent = "‖";
    shuffleBtn.textContent = "■";
    resetBars();
    const algo = algorithmSelect.value;
    if (algo === "bubble") bubbleSort();
    else if (algo === "selection") selectionSort();
  } else {
    isPaused = !isPaused;
    runBtn.textContent = isPaused ? "►" : "‖";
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
    soundQueue = [];
    stopTimer();
    runBtn.textContent = "►";
    shuffleBtn.textContent = "🔀";
  }
};

voiceBtn.onclick = () => {
  isSoundOn = !isSoundOn;
  voiceBtn.textContent = isSoundOn ? "🔊" : "🔇";
  voiceBtn.classList.toggle("sound-on", isSoundOn);
  voiceBtn.classList.toggle("sound-off", !isSoundOn);
};

// ========== Sliders ==========
thicknessInput.oninput = () => {
  updateSliderDisplays();
  const maxSize = Math.floor((container.offsetWidth - 20) / thicknessInput.value);
  sizeInput.value = Math.min(sizeInput.value, maxSize);
  updateSliderDisplays();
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

// ========== INIT ==========
window.onload = () => {
  updateSliderDisplays();
  createBars(sizeInput.value, thicknessInput.value);
  updateRecordDisplay();
};
