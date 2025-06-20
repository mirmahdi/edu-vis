let container = document.getElementById("bar-container");
let sizeInput = document.getElementById("size");
let thicknessInput = document.getElementById("thickness");
let speedInput = document.getElementById("speed");
let algorithmSelect = document.getElementById("algorithm");
let timerDisplay = document.getElementById("timer");
let pauseBtn = document.getElementById("pause");
let baseSpeedInput = document.getElementById("base-speed");

let array = [], bars, interval;
let isPaused = false, isStopped = false;
let animationStart = 0, pauseStart = 0;
let pausedDuration = 0;
let sortRecords = {
  bubble: null,
  selection: null
};

// Display slider values
function updateSliderValues() {
  document.getElementById("size-value").textContent = sizeInput.value;
  document.getElementById("thickness-value").textContent = thicknessInput.value;
  document.getElementById("speed-value").textContent = speedInput.value;
}
thicknessInput.oninput = updateSliderValues;
sizeInput.oninput = updateSliderValues;
speedInput.oninput = updateSliderValues;

// Bar creation
function createBars(size, thickness) {
  container.innerHTML = "";
  array = Array.from({ length: size }, () => Math.floor(Math.random() * 300) + 20);
  for (let val of array) {
    let bar = document.createElement("div");
    bar.classList.add("bar");
    bar.style.height = `${val}px`;
    bar.style.width = `${thickness}px`;
    container.appendChild(bar);
  }
  bars = container.children;
}

// Timer logic
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function updateTimer() {
  let now = performance.now();
  let elapsed = now - animationStart - pausedDuration;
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

// Logging with normalization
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
      let { raw, speed } = sortRecords[algo];
      let normalized = (raw * speed) / base;
      span.textContent = `${normalized.toFixed(2)}s (raw: ${raw.toFixed(2)}s)`;
    }
  }
}

// Pausing
function waitWhilePaused() {
  return new Promise(resolve => {
    const check = () => {
      if (!isPaused) resolve();
      else setTimeout(check, 100);
    };
    check();
  });
}

// Sort Algorithms
async function bubbleSort() {
  startTimer();
  for (let i = 0; i < bars.length - 1 && !isStopped; i++) {
    for (let j = 0; j < bars.length - i - 1 && !isStopped; j++) {
      if (isPaused) await waitWhilePaused();

      bars[j].classList.add("active");
      bars[j + 1].classList.add("active");

      if (array[j] > array[j + 1]) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        bars[j].style.height = `${array[j]}px`;
        bars[j + 1].style.height = `${array[j + 1]}px`;
      }

      await sleep(101 - speedInput.value);

      bars[j].classList.remove("active");
      bars[j + 1].classList.remove("active");
    }
    bars[bars.length - i - 1].classList.add("sorted");
  }
  bars[0].classList.add("sorted");
  stopTimer();
  if (!isStopped) logSort("bubble", (performance.now() - animationStart - pausedDuration) / 1000, parseFloat(speedInput.value));
}

async function selectionSort() {
  startTimer();
  for (let i = 0; i < bars.length && !isStopped; i++) {
    let minIndex = i;
    bars[minIndex].classList.add("active");

    for (let j = i + 1; j < bars.length && !isStopped; j++) {
      if (isPaused) await waitWhilePaused();

      bars[j].classList.add("active");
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
    }

    bars[minIndex].classList.remove("active");
    bars[i].classList.add("sorted");
  }
  stopTimer();
  if (!isStopped) logSort("selection", (performance.now() - animationStart - pausedDuration) / 1000, parseFloat(speedInput.value));
}

// Button logic
document.getElementById("start").onclick = () => {
  isStopped = false;
  isPaused = false;
  pauseBtn.textContent = "Pause";
  resetBars();
  let algo = algorithmSelect.value;
  if (algo === "bubble") bubbleSort();
  else if (algo === "selection") selectionSort();
};

pauseBtn.onclick = () => {
  isPaused = !isPaused;
  if (isPaused) {
    pauseStart = performance.now();
    clearInterval(interval);
    pauseBtn.textContent = "Resume";
  } else {
    let pauseEnd = performance.now();
    pausedDuration += pauseEnd - pauseStart;
    interval = setInterval(updateTimer, 50);
    pauseBtn.textContent = "Pause";
  }
};

document.getElementById("stop").onclick = () => {
  isStopped = true;
  isPaused = false;
  pauseBtn.textContent = "Pause";
  stopTimer();
};

document.getElementById("shuffle").onclick = () => {
  isStopped = true;
  isPaused = false;
  pauseBtn.textContent = "Pause";
  stopTimer();
  createBars(sizeInput.value, thicknessInput.value);
};

// Recalculate normalized times
baseSpeedInput.oninput = () => {
  updateBaseSpeedSliderDisplay();
  updateRecordDisplay();
};

function resetBars() {
  for (let bar of bars) {
    bar.classList.remove("active", "sorted");
  }
}

// Adjust bar count for thickness
function updateBarSizeAndCount() {
  let size = Math.min(
    Math.floor((container.offsetWidth - 20) / thicknessInput.value),
    sizeInput.max
  );
  sizeInput.value = size;
  createBars(size, thicknessInput.value);
  updateSliderValues();
}

function updateBaseSpeedSliderDisplay() {
  document.getElementById("base-speed-value").textContent = baseSpeedInput.value;
}

thicknessInput.oninput = updateBarSizeAndCount;
sizeInput.oninput = () => {
  createBars(sizeInput.value, thicknessInput.value);
  updateSliderValues();
};

// Initialize
window.onload = () => {
  updateSliderValues();
	updateBaseSpeedSliderDisplay();
  createBars(sizeInput.value, thicknessInput.value);
  updateRecordDisplay();
};
