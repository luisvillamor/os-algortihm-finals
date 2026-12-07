/*
  Result lists and helpers used by all four algorithms.
  Index 0 is P1, index 1 is P2, and so on.
*/

// CPU results
let startTime = [];       // first time on the CPU
let completionTime = [];  // finish time
let turnaroundTime = [];  // CT - AT
let waitingTime = [];     // TAT - BT
let responseTime = [];    // first CPU - AT
let ganttNames = [];      // Gantt block names (P1, Idle, ...)
let ganttStarts = [];
let ganttEnds = [];
let cpuSteps = [];        // step-by-step text

// disk results
let pathCylinders = [];   // head stops in order
let pathNotes = [];       // "", "End of disk" or "Jump (counted)"
let headMoves = [];       // distance of each move
let totalMovement = 0;
let diskSteps = [];       // step-by-step text


// 2 decimal places
function round2(number) {
  return Math.round(number * 100) / 100;
}

// clear old results. startTime -1 = has not run yet
function resetCpuData(n) {
  startTime = [];
  completionTime = [];
  turnaroundTime = [];
  waitingTime = [];
  responseTime = [];
  ganttNames = [];
  ganttStarts = [];
  ganttEnds = [];
  cpuSteps = [];

  for (let i = 0; i < n; i++) {
    startTime.push(-1);
    completionTime.push(0);
  }
}

// Process indexes sorted by arrival (bubble sort), same arrival keeps the lower
// number first. The algorithms only switch on a strictly smaller time, so ties
// go to whoever is first in this order.
function sortByArrival(at) {
  let order = [];
  for (let i = 0; i < at.length; i++) {
    order.push(i);
  }

  for (let i = 0; i < order.length - 1; i++) {
    for (let j = 0; j < order.length - 1 - i; j++) {
      let a = order[j];
      let b = order[j + 1];

      if (at[a] > at[b] || (at[a] === at[b] && a > b)) {
        order[j] = b;
        order[j + 1] = a;
      }
    }
  }

  return order;
}

// name of the last Gantt block, "" if none
function lastGanttName() {
  if (ganttNames.length === 0) {
    return "";
  }
  return ganttNames[ganttNames.length - 1];
}

function addGanttBlock(name, start, end) {
  ganttNames.push(name);
  ganttStarts.push(start);
  ganttEnds.push(end);
}

// TAT, WT and RT for every process
function computeTimes(at, bt) {
  turnaroundTime = [];
  waitingTime = [];
  responseTime = [];

  for (let i = 0; i < at.length; i++) {
    let tat = completionTime[i] - at[i];
    let wt = tat - bt[i];
    let rt = startTime[i] - at[i];

    turnaroundTime.push(tat);
    waitingTime.push(wt);
    responseTime.push(rt);
  }
}

// bubble sort for the disk requests
function sortNumbers(numbers) {
  // copy so the original list isn't changed
  let sorted = [];
  for (let i = 0; i < numbers.length; i++) {
    sorted.push(numbers[i]);
  }

  for (let i = 0; i < sorted.length - 1; i++) {
    for (let j = 0; j < sorted.length - 1 - i; j++) {
      if (sorted[j] > sorted[j + 1]) {
        let temp = sorted[j];
        sorted[j] = sorted[j + 1];
        sorted[j + 1] = temp;
      }
    }
  }

  return sorted;
}

// clear old results, path starts at the head
function resetDiskData(head) {
  pathCylinders = [];
  pathNotes = [];
  headMoves = [];
  totalMovement = 0;
  diskSteps = [];

  addStop(head, "");
}

function addStop(cylinder, note) {
  pathCylinders.push(cylinder);
  pathNotes.push(note);
}

// distance between stops, plus the total
function computeMovement() {
  headMoves = [];
  totalMovement = 0;

  for (let i = 1; i < pathCylinders.length; i++) {
    let move = Math.abs(pathCylinders[i] - pathCylinders[i - 1]);
    headMoves.push(move);
    totalMovement = totalMovement + move;
  }
}