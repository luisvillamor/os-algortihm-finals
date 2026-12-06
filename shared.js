/*
  Shared helpers used by all four algorithms.
  Keeping them in one place means every module computes
  the numbers the same way.
*/

// Tie rule from the instructions (section 4.3):
// the smaller value goes first. If tied, the earlier arrival goes first.
// If still tied, the lower process number goes first.
// Returns true if process a should go before process b.
function comesFirst(a, aValue, b, bValue) {
  if (aValue !== bValue) {
    return aValue < bValue;
  }
  if (a.at !== b.at) {
    return a.at < b.at;
  }
  return a.id < b.id;
}

// Rounds a number to 2 decimal places (for display only).
function round2(x) {
  return Math.round(x * 100) / 100;
}

// Computes TAT, WT and RT for each process, plus the averages,
// CPU utilization and throughput.
//   Turnaround (TAT) = Completion - Arrival
//   Waiting    (WT)  = Turnaround - Burst
//   Response   (RT)  = First CPU time - Arrival
function computeCpuMetrics(list, gantt) {
  let rows = [];
  let totalTat = 0;
  let totalWt = 0;
  let totalRt = 0;

  for (let i = 0; i < list.length; i++) {
    let p = list[i];
    let tat = p.ct - p.at;
    let wt = tat - p.bt;
    let rt = p.start - p.at;

    rows.push({
      name: p.name,
      at: p.at,
      bt: p.bt,
      start: p.start,
      ct: p.ct,
      tat: tat,
      wt: wt,
      rt: rt
    });

    totalTat = totalTat + tat;
    totalWt = totalWt + wt;
    totalRt = totalRt + rt;
  }

  // Total time = from time 0 until the last process finishes.
  let totalTime = gantt[gantt.length - 1].end;

  // Busy time = all the time the CPU was NOT idle.
  let busyTime = 0;
  for (let i = 0; i < gantt.length; i++) {
    if (gantt[i].name !== "Idle") {
      busyTime = busyTime + (gantt[i].end - gantt[i].start);
    }
  }

  let n = list.length;

  return {
    rows: rows,
    totalTat: totalTat,
    totalWt: totalWt,
    totalRt: totalRt,
    avgTat: totalTat / n,
    avgWt: totalWt / n,
    avgRt: totalRt / n,
    totalTime: totalTime,
    busyTime: busyTime,
    utilization: (busyTime / totalTime) * 100,
    throughput: n / totalTime
  };
}

// Computes the head movement of every step, the total head movement
// and the average seek distance.
//   Movement of one step = |to - from|
//   Average seek distance = total movement / number of requests
function computeDiskMetrics(path, requestCount) {
  let steps = [];
  let total = 0;

  for (let i = 1; i < path.length; i++) {
    let from = path[i - 1].cylinder;
    let to = path[i].cylinder;
    let move = Math.abs(to - from);

    steps.push({ from: from, to: to, move: move, note: path[i].note });
    total = total + move;
  }

  return {
    steps: steps,
    total: total,
    average: total / requestCount
  };
}
