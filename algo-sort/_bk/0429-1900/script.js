let container = document.getElementById("bar-container");
let sizeInput = document.getElementById("size");
let speedInput = document.getElementById("speed");
let array = [];

function createBars(size) {
  container.innerHTML = "";
  array = Array.from({ length: size }, () => Math.floor(Math.random() * 300) + 20);
  for (let val of array) {
    let bar = document.createElement("div");
    bar.classList.add("bar");
    bar.style.height = `${val}px`;
    container.appendChild(bar);
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function bubbleSort() {
  let bars = container.children;
  for (let i = 0; i < bars.length - 1; i++) {
    for (let j = 0; j < bars.length - i - 1; j++) {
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
}

async function selectionSort() {
  let bars = container.children;
  let n = bars.length;

  for (let i = 0; i < n; i++) {
    let minIndex = i;
    bars[minIndex].classList.add("active");

    for (let j = i + 1; j < n; j++) {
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
}

document.getElementById("shuffle").onclick = () => createBars(sizeInput.value);

document.getElementById("start").onclick = () => {
  let algorithm = document.getElementById("algorithm").value;
  if (algorithm === "bubble") bubbleSort();
  else if (algorithm === "selection") selectionSort();
};

sizeInput.oninput = () => createBars(sizeInput.value);

createBars(sizeInput.value);
