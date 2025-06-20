// scripts.js — Search Algorithms Visualizer

const container = document.getElementById("bar-container");
const sizeInput = document.getElementById("size");
const speedInput = document.getElementById("speed");
const searchInput = document.getElementById("search-value");
const algorithmSelect = document.getElementById("algorithm");
const worstCaseCheck = document.getElementById("worst-case");

const sizeValue = document.getElementById("size-value");
const speedValue = document.getElementById("speed-value");
const timerDisplay = document.getElementById("timer");
const comparisonDisplay = document.getElementById("comparison-count");
const resultDisplay = document.getElementById("search-result");

const runBtn = document.getElementById("toggle-run");
const shuffleBtn = document.getElementById("toggle-shuffle");
const voiceBtn = document.getElementById("voice");

let array = [];
let bars = [];
let isRunning = false;
let isPaused = false;
let isStopped = false;
let isSoundOn = true;
let animationStart = 0;
let comparisonCount = 0;
let interval;

// Setup sound
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let soundQueue = [];
let lastPlayedTime = 0;
const soundInterval = 60;

function heightToFrequency(value) {
  return 200 + ((value - 1) / 999) * 800;
}

function playTone(value, type = "compare") {
  if (!isSoundOn) return;
  if (soundQueue.length > 10) soundQueue.shift();
  const freq = heightToFrequency(value);
  soundQueue.push({ freq, type });
}

setInterval(() => {
  if (!isSoundOn || isPaused || isStopped || soundQueue.length === 0) return;
  const now = performance.now();
  if (now - lastPlayedTime >= soundInterval) {
    const { freq } = soundQueue.shift();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    osc.type = "sine";
    gain.gain.value = 0.05;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
    lastPlayedTime = now;
  }
}, 10);

function updateSliders() {
  sizeValue.textContent = sizeInput.value;
  speedValue.textContent = speedInput.value;
}

function createBars(size) {
  container.innerHTML = "";
  array = Array.from({ length: size }, () => Math.floor(Math.random() * 999) + 1).sort((a, b) => a - b);
  for (let val of array) {
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = `${val / 3}px`;
    bar.textContent = val;
    container.appendChild(bar);
  }
  bars = [...container.children];
}

function resetBars() {
  bars.forEach(b => b.classList.remove("active", "found"));
}

function sleep(ms) {
  return new Promise(res => setTimeout(res, ms));
}

function startTimer() {
  animationStart = performance.now();
  comparisonCount = 0;
  comparisonDisplay.textContent = `🔍 Comparisons: 0`;
  interval = setInterval(() => {
    const t = (performance.now() - animationStart) / 1000;
    timerDisplay.textContent = `⏱ Time: ${t.toFixed(2)}s`;
  }, 50);
}

function stopTimer() {
  clearInterval(interval);
  const t = (performance.now() - animationStart) / 1000;
  timerDisplay.textContent = `⏱ Time: ${t.toFixed(2)}s`;
}

async function linearSearch(value) {
  startTimer();
  for (let i = 0; i < array.length && !isStopped; i++) {
    bars[i].classList.add("active");
    playTone(array[i]);
    comparisonCount++;
    comparisonDisplay.textContent = `🔍 Comparisons: ${comparisonCount}`;
    await sleep(101 - speedInput.value);
    if (array[i] == value) {
      bars[i].classList.add("found");
      resultDisplay.textContent = `✅ Found at index ${i}`;
      break;
    }
    bars[i].classList.remove("active");
  }
  stopTimer();
  isRunning = false;
  runBtn.textContent = "►";
  shuffleBtn.textContent = "🔀";
  runBtn.disabled = true;
}

async function binarySearch(value) {
  startTimer();
  let left = 0, right = array.length - 1;
  while (left <= right && !isStopped) {
    const mid = Math.floor((left + right) / 2);
    bars[mid].classList.add("active");
    playTone(array[mid]);
    comparisonCount++;
    comparisonDisplay.textContent = `🔍 Comparisons: ${comparisonCount}`;
    await sleep(101 - speedInput.value);
    if (array[mid] == value) {
      bars[mid].classList.add("found");
      resultDisplay.textContent = `✅ Found at index ${mid}`;
      break;
    } else {
      bars[mid].classList.remove("active");
      if (array[mid] < value) left = mid + 1;
      else right = mid - 1;
    }
  }
  stopTimer();
  isRunning = false;
  runBtn.textContent = "►";
  shuffleBtn.textContent = "🔀";
  runBtn.disabled = true;
}

runBtn.onclick = () => {
  if (!isRunning) {
    isRunning = true;
    isStopped = false;
    resetBars();
    runBtn.textContent = "‖";
    shuffleBtn.textContent = "■";
    resultDisplay.textContent = "";
    let value;
    if (worstCaseCheck.checked) {
      value = algorithmSelect.value === "linear" ? 9999 : -1; // force worst-case path
    } else {
      value = parseInt(searchInput.value);
    }
    if (isNaN(value)) {
      alert("Please enter a valid search value.");
      isRunning = false;
      runBtn.textContent = "►";
      return;
    }
    if (algorithmSelect.value === "linear") linearSearch(value);
    else if (algorithmSelect.value === "binary") binarySearch(value);
  } else {
    isPaused = !isPaused;
    runBtn.textContent = isPaused ? "►" : "‖";
  }
};

shuffleBtn.onclick = () => {
  if (!isRunning) {
    createBars(sizeInput.value);
    runBtn.disabled = false;
    resultDisplay.textContent = "";
  } else {
    isStopped = true;
    isRunning = false;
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

sizeInput.oninput = () => {
  updateSliders();
  createBars(sizeInput.value);
};
speedInput.oninput = updateSliders;

window.onload = () => {
  updateSliders();
  createBars(sizeInput.value);
};
