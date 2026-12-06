/*
  shared.js
  Result lists and small helper functions used by all four algorithms.

  Every list uses the same position for the same process:
  position 0 is P1, position 1 is P2, and so on.
*/

// ===== CPU results (filled in by runSJF or runSRTF) =====
let startTime = [];       // first time each process got the CPU
let completionTime = [];  // time each process finished
let turnaroundTime = [];  // TAT = CT - AT
let waitingTime = [];     // WT  = TAT - BT
let responseTime = [];    // RT  = first CPU time - AT
let ganttNames = [];      // name in each Gantt block ("P1", "Idle", ...)
let ganttStarts = [];     // start time of each Gantt block
let ganttEnds = [];       // end time of each Gantt block
let ganttQueues = [];     // ready queue (list of names) at the start of each Gantt block
let cpuSteps = [];        // the step-by-step explanation

// ===== Disk results (filled in by runSCAN or runCLOOK) =====
let pathCylinders = [];   // every stop of the head, in order
let pathNotes = [];       // a note for each stop ("", "End of disk", "Jump (counted)")
let headMoves = [];       // how far the head moved to reach each stop
let totalMovement = 0;    // total head movement
let diskSteps = [];       // the step-by-step explanation


// Rounds a number to 2 decimal places. Example: 2.3333 becomes 2.33
function round2(number) {
  return Math.round(number * 100) / 100;
}

// Empties the CPU result lists before a new calculation.
// startTime starts at -1 for every process, which means "has not run yet".
function resetCpuData(n) {
  startTime = [];
  completionTime = [];
  turnaroundTime = [];
  waitingTime = [];
  responseTime = [];
  ganttNames = [];
  ganttStarts = [];
  ganttEnds = [];
  ganttQueues = [];
  cpuSteps = [];

  for (let i = 0; i < n; i++) {
    startTime.push(-1);
    completionTime.push(0);
  }
}

// Gives back the process positions sorted by arrival time (bubble sort).
// If two processes arrive at the same time, the lower process number goes first.
// The algorithms go through this order and only pick a process with a
// STRICTLY smaller time, so on a tie the earlier one wins.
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

// Gives back the name in the last Gantt block ("" if there are no blocks yet).
function lastGanttName() {
  if (ganttNames.length === 0) {
    return "";
  }
  return ganttNames[ganttNames.length - 1];
}

// Adds a block to the Gantt chart.
// queue (optional) = the names of the processes waiting at the start of the block.
function addGanttBlock(name, start, end, queue) {
  if (queue === undefined) {
    queue = [];
  }
  ganttNames.push(name);
  ganttStarts.push(start);
  ganttEnds.push(end);
  ganttQueues.push(queue);
}

// Works out TAT, WT and RT for every process.
function computeTimes(at, bt) {
  turnaroundTime = [];
  waitingTime = [];
  responseTime = [];

  for (let i = 0; i < at.length; i++) {
    let tat = completionTime[i] - at[i];   // Turnaround = Completion - Arrival
    let wt = tat - bt[i];                  // Waiting    = Turnaround - Burst
    let rt = startTime[i] - at[i];         // Response   = First CPU time - Arrival

    turnaroundTime.push(tat);
    waitingTime.push(wt);
    responseTime.push(rt);
  }
}

// Sorts numbers from smallest to biggest (bubble sort). Used by SCAN and C-LOOK.
function sortNumbers(numbers) {
  // Copy the list first so the original order stays the same.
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

// Empties the disk result lists and puts the head at its starting cylinder.
function resetDiskData(head) {
  pathCylinders = [];
  pathNotes = [];
  headMoves = [];
  totalMovement = 0;
  diskSteps = [];

  addStop(head, "");
}

// Adds one stop to the head's path.
function addStop(cylinder, note) {
  pathCylinders.push(cylinder);
  pathNotes.push(note);
}

// Works out how far the head moves to reach each stop, and the total.
function computeMovement() {
  headMoves = [];
  totalMovement = 0;

  for (let i = 1; i < pathCylinders.length; i++) {
    let move = Math.abs(pathCylinders[i] - pathCylinders[i - 1]);
    headMoves.push(move);
    totalMovement = totalMovement + move;
  }
}
