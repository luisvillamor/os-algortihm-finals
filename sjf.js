/*
  SJF - Shortest Job First (Non-Preemptive)
  Owner: (write the owner's name here)

  1. Look at the processes that have arrived.
  2. Run the one with the shortest burst time until it finishes.
  3. If no process has arrived yet, the CPU is idle.
*/

// Runs SJF. at = arrival times, bt = burst times.
// The answers go into the result lists in shared.js.
function runSJF(at, bt) {
  let n = at.length;
  resetCpuData(n);

  let done = [];
  for (let i = 0; i < n; i++) {
    done.push(false);
  }

  let order = sortByArrival(at);
  let time = 0;
  let finished = 0;

  while (finished < n) {
    // Find the arrived process with the shortest burst time.
    let best = -1;
    for (let k = 0; k < n; k++) {
      let i = order[k];
      if (done[i] === false && at[i] <= time) {
        if (best === -1 || bt[i] < bt[best]) {
          best = i;
        }
      }
    }

    if (best === -1) {
      // Nothing has arrived yet, so the CPU is idle until the next arrival.
      let next = 0;
      for (let k = 0; k < n; k++) {
        let i = order[k];
        if (done[i] === false) {
          next = at[i];
          break;
        }
      }

      cpuSteps.push("Time " + time + ": no process has arrived, so the CPU is idle until " + next + ".");
      addGanttBlock("Idle", time, next);
      time = next;
    } else {
      // Run the chosen process until it is done.
      let name = "P" + (best + 1);
      cpuSteps.push("Time " + time + ": " + name + " has the shortest burst time (" + bt[best] +
        "), so it runs until " + (time + bt[best]) + ".");
      addGanttBlock(name, time, time + bt[best]);

      startTime[best] = time;
      time = time + bt[best];
      completionTime[best] = time;
      done[best] = true;
      finished = finished + 1;
    }
  }
}
