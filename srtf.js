/*
  SRTF - Shortest Remaining Time First (Preemptive)
  Owner: (write the owner's name here)

  1. Go through time 1 unit at a time.
  2. Each unit, run the arrived process with the shortest remaining time.
  3. If a new process has a strictly shorter time, it takes over
     (the running process is preempted).
  4. If no process is ready, the CPU is idle.
*/

// Runs SRTF. at = arrival times, bt = burst times.
// The answers go into the result lists in shared.js.
function runSRTF(at, bt) {
  let n = at.length;
  resetCpuData(n);

  // Time left for each process.
  let remaining = [];
  for (let i = 0; i < n; i++) {
    remaining.push(bt[i]);
  }

  let order = sortByArrival(at);
  let time = 0;
  let finished = 0;
  let running = -1; // the process that ran in the last time unit (-1 = none)

  while (finished < n) {
    // Find the arrived process with the shortest remaining time.
    // On a tie the earlier arrival wins, so the running process keeps going.
    let best = -1;
    for (let k = 0; k < n; k++) {
      let i = order[k];
      if (remaining[i] > 0 && at[i] <= time) {
        if (best === -1 || remaining[i] < remaining[best]) {
          best = i;
        }
      }
    }

    // The processes that have arrived and are not finished (in arrival order).
    let queue = [];
    for (let k = 0; k < n; k++) {
      let i = order[k];
      if (remaining[i] > 0 && at[i] <= time) {
        queue.push("P" + (i + 1));
      }
    }

    if (best === -1) {
      // No process is ready, so the CPU is idle for 1 time unit.
      if (lastGanttName() !== "Idle") {
        cpuSteps.push("Time " + time + ": no process is ready, so the CPU is idle.");
      }
      runOneUnit("Idle", time, at, queue);
      running = -1;
    } else {
      let name = "P" + (best + 1);

      // Write a step only when the CPU switches to a different process.
      if (lastGanttName() !== name) {
        let text = "Time " + time + ": " + name + " has the shortest remaining time (" +
          remaining[best] + "), so it runs.";
        if (running !== -1 && remaining[running] > 0) {
          text = text + " P" + (running + 1) + " is preempted (stopped).";
        }
        cpuSteps.push(text);
      }

      // Remember the first time this process got the CPU.
      if (startTime[best] === -1) {
        startTime[best] = time;
      }

      // Run it for 1 time unit.
      runOneUnit(name, time, at, queue);
      remaining[best] = remaining[best] - 1;
      running = best;

      // Check if it just finished.
      if (remaining[best] === 0) {
        completionTime[best] = time + 1;
        finished = finished + 1;
        cpuSteps.push("Time " + (time + 1) + ": " + name + " finishes.");
      }
    }

    time = time + 1;
  }
}

// Adds 1 time unit to the Gantt chart.
// If the same name is already at the end, that block just gets longer,
// unless a process arrives at this time. Then a new block starts, so the
// chart is cut at every arrival and the ready queue is shown there.
function runOneUnit(name, time, at, queue) {
  let arrival = false;
  for (let i = 0; i < at.length; i++) {
    if (at[i] === time) {
      arrival = true;
    }
  }

  if (lastGanttName() === name && arrival === false) {
    ganttEnds[ganttEnds.length - 1] = time + 1;
  } else {
    addGanttBlock(name, time, time + 1, queue);
  }
}
