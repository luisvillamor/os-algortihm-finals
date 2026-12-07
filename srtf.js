/*
  SRTF (preemptive)
  Owner: Adrian Joseph Salim

  Moves 1 time unit at a time and always runs whoever has the least time left.
  A new process only takes over if its time is strictly shorter.
*/

// at = arrival times, bt = burst times. Results go to the lists in shared.js.
function runSRTF(at, bt) {
  let n = at.length;
  resetCpuData(n);

  // time left per process
  let remaining = [];
  for (let i = 0; i < n; i++) {
    remaining.push(bt[i]);
  }

  let order = sortByArrival(at);
  let time = 0;
  let finished = 0;
  let running = -1; // who ran in the last unit, -1 if nobody

  while (finished < n) {
    // pick the shortest remaining time (ties go to the earlier arrival)
    let best = -1;
    for (let k = 0; k < n; k++) {
      let i = order[k];
      if (remaining[i] > 0 && at[i] <= time) {
        if (best === -1 || remaining[i] < remaining[best]) {
          best = i;
        }
      }
    }

    if (best === -1) {
      // nothing ready, idle for 1 unit
      if (lastGanttName() !== "Idle") {
        cpuSteps.push("Time " + time + ": no process is ready, so the CPU is idle.");
      }
      runOneUnit("Idle", time, at);
      running = -1;
    } else {
      let name = "P" + (best + 1);

      // only log a step when the CPU switches
      if (lastGanttName() !== name) {
        let text = "Time " + time + ": " + name + " has the shortest remaining time (" +
          remaining[best] + "), so it runs.";
        if (running !== -1 && remaining[running] > 0) {
          text = text + " P" + (running + 1) + " is preempted (stopped).";
        }
        cpuSteps.push(text);
      }

      // first time on the CPU, needed for response time
      if (startTime[best] === -1) {
        startTime[best] = time;
      }

      runOneUnit(name, time, at);
      remaining[best] = remaining[best] - 1;
      running = best;

      // done?
      if (remaining[best] === 0) {
        completionTime[best] = time + 1;
        finished = finished + 1;
        cpuSteps.push("Time " + (time + 1) + ": " + name + " finishes.");
      }
    }

    time = time + 1;
  }
}

// Adds 1 unit to the Gantt chart. Extends the last block if it's the same
// process, but starts a new one at every arrival so that time shows up.
function runOneUnit(name, time, at) {
  let arrival = false;
  for (let i = 0; i < at.length; i++) {
    if (at[i] === time) {
      arrival = true;
    }
  }

  if (lastGanttName() === name && arrival === false) {
    ganttEnds[ganttEnds.length - 1] = time + 1;
  } else {
    addGanttBlock(name, time, time + 1);
  }
}
