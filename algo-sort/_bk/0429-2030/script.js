// DOM Elements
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

const pauseBtn = document.getElementById("pause");
const shuffleBtn = document.getElementById("shuffle");
const startStopBtn = document.getElementById("start-stop");
const voiceBtn = document.getElementById("voice");

// App State
let array = [];
let bars;
let interval;
let isPaused = false;
let isStopped = false;
let isRunning = false;
let isSoundOn = true;

let animationStart = 0;
let pauseStart = 0;
let pausedDuration = 0;

const sortRecords = {
  bubble: null,
  selection: null
};

// Audio Setup
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let soundQueue = [];
let lastPlayedTime = 0;
const soundInterval = 60; // milliseconds between tones

function heightToFrequency(height) {
  const min = 20, max = 320;
  return 200 + ((height - min) / (max - min)) * (1000 - 200);
}

function playBarTone(height, type = "compare") {
  if (!isSoundOn) return;
  const freq = heightToFrequency(height);
  const waveform = type === "swap" ? "triangle" : "sine";
  soundQueue.push({ freq, waveform });
}

// Throttled Sound Player
setInterval(() => {
  if (!isSoundOn || isPaused || isStopped || soundQueue.length === 0) return;

  const now = performance.now();
  if (now - lastPlayedTime >= soundInterval) {
    const { freq, waveform } = soundQueue.shift();

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.05);

    lastPlayedTime = now;
  }
}, 10);

// Core UI Logic
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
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
  for (let bar of bars) {
    bar.classList.remove("active", "sorted");
  }
}

function updateTimer() {
  const now = performance.now();
  const elapsed = now - animationStart - pausedDuration;
  timerDisplay.textContent = `⏱ Time: ${(elapsed / 1000).toFixed(2)}s`;
}

function startTimer() {
  animationStart = performance.now();
  pausedDuration = 0;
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

function logSort(algorithm, duration, speed) {
  sortRecords[algorithm] = { raw: duration, speed };
  updateRecordDisplay();
}

function updateRecordDisplay() {
  const base = parseFloat(baseSpeedInput.value);
  for (let algo in sortRecords) {
    const span = document.getElementById(`record-${algo}`);
    if (!sortRecords[algo]) {
      span.textContent = "—";
    } else {
      const { raw, speed } = sortRecords[algo];
      const normalized = (raw * speed) / base;
      span.textContent = `${normalized.toFixed(2)}s (raw: ${raw.toFixed(2)}s)`;
    }
  }
}

// Sorting Algorithms
async function bubbleSort() {
  startTimer();
  const total = bars.length;
  for (let i = 0; i < total - 1 && !isStopped; i++) {
    for (let j = 0; j < total - i - 1 && !isStopped; j++) {
      if (isPaused) await waitWhilePaused();

      bars[j].classList.add("active");
      bars[j + 1].classList.add("active");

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
    bars[total - i - 1].classList.add("sorted");
  }
  bars[0].classList.add("sorted");
  stopTimer();
  if (!isStopped) {
    const elapsed = (performance.now() - animationStart - pausedDuration) / 1000;
    logSort("bubble", elapsed, parseFloat(speedInput.value));
  }
  isRunning = false;
  startStopBtn.textContent = "▶️";
}

async function selectionSort() {
  startTimer();
  const total = bars.length;
  for (let i = 0; i < total && !isStopped; i++) {
    let minIndex = i;
    bars[minIndex].classList.add("active");

    for (let j = i + 1; j < total && !isStopped; j++) {
      if (isPaused) await waitWhilePaused();

      bars[j].classList.add("active");

      playBarTone(array[j], "compare");
      await sleep(101 - speedInput.value);

      if (array[j] < array[minIndex]) {
        bars[minIndex].classList.remove("active");
        minIndex = j;
        bars[minIndex].classList.add("active");
      } else {
        bars[j].classList.remove("active");
      }
    }

    if (minIndex !== i) {
      [array[i], array[minIndex]] = [array[minIndex], array[i]];
      bars[i].style.height = `${array[i]}px`;
      bars[minIndex].style.height = `${array[minIndex]}px`;

      playBarTone(array[i], "swap");
    }

    bars[minIndex].classList.remove("active");
    bars[i].classList.add("sorted");
  }

  stopTimer();
  if (!isStopped) {
    const elapsed = (performance.now() - animationStart - pausedDuration) / 1000;
    logSort("selection", elapsed, parseFloat(speedInput.value));
  }
  isRunning = false;
  startStopBtn.textContent = "▶️";
}

// Button Actions
startStopBtn.onclick = () => {
  if (!isRunning) {
    isStopped = false;
    isPaused = false;
    pauseBtn.textContent = "⏸";
    startStopBtn.textContent = "⏹";
    resetBars();
    const algo = algorithmSelect.value;
    if (algo === "bubble") bubbleSort();
    else if (algo === "selection") selectionSort();
    isRunning = true;
  } else {
    isStopped = true;
    soundQueue = [];
    stopTimer();
    startStopBtn.textContent = "▶️";
    isRunning = false;
  }
};

pauseBtn.onclick = () => {
  isPaused = !isPaused;
  if (isPaused) {
    pauseStart = performance.now();
    clearInterval(interval);
    pauseBtn.textContent = "▶";
  } else {
    const pauseEnd = performance.now();
    pausedDuration += pauseEnd - pauseStart;
    interval = setInterval(updateTimer, 50);
    pauseBtn.textContent = "⏸";
  }
};

shuffleBtn.onclick = () => {
  isStopped = true;
  isRunning = false;
  isPaused = false;
  soundQueue = [];
  stopTimer();
  startStopBtn.textContent = "▶️";
  pauseBtn.textContent = "⏸";
  createBars(sizeInput.value, thicknessInput.value);
};

voiceBtn.onclick = () => {
  isSoundOn = !isSoundOn;
  if (isSoundOn) {
    voiceBtn.textContent = "🔊";
    voiceBtn.classList.remove("sound-off");
    voiceBtn.classList.add("sound-on");
  } else {
    voiceBtn.textContent = "🔇";
    voiceBtn.classList.remove("sound-on");
    voiceBtn.classList.add("sound-off");
  }
};

// Sliders
thicknessInput.oninput = () => {
  updateSliderDisplays();
  const size = Math.min(
    Math.floor((container.offsetWidth - 20) / thicknessInput.value),
    sizeInput.max
  );
  sizeInput.value = size;
  updateSliderDisplays();
  createBars(size, thicknessInput.value);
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

// Init
window.onload = () => {
  updateSliderDisplays();
  createBars(sizeInput.value, thicknessInput.value);
  updateRecordDisplay();
};
