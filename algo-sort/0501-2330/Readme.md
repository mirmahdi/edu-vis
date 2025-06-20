# Sorting Algorithms Visualizer

A web-based tool for visualizing and comparing the performance of a variety of sorting algorithms. Built with plain HTML, CSS and JavaScript, it’s designed for students and educators to explore how different sorts operate step by step.

## Features

- **Algorithms included**  
  - Bubble Sort  
  - Selection Sort  
  - Insertion Sort  
  - Merge Sort  
  - Quick Sort  
  - Heap Sort  
  - Counting Sort  
  - Bucket Sort  
  - Radix Sort (LSD, base-10)  
  - Shell Sort  

- **Interactive controls**  
  - Adjustable bar count and thickness (live value display)  
  - Speed coefficient slider to throttle or accelerate animations  
  - Start/Pause/Resume, Shuffle/Reset, and Sound On/Off toggles  
  - Voice-control button for hands-free start/pause  

- **Visual & audio feedback**  
  - Bars highlight on compare and swap/overwrite steps  
  - Distinct tones for comparisons vs. swaps, pitched by bar height  
  - Throttled sound queue with a single shared AudioContext for smooth playback  

- **Dashboard & statistics**  
  - Real-time timing panel showing each algorithm’s run duration (normalized)  
  - Automatic reset of timers and statistics when parameters change or on reshuffle  

## Live Preview

Open the `index.html` file in your browser, or serve the files with a simple HTTP server:

```bash
python -m http.server 8000
