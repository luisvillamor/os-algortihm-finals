/*
  SJF (non-preemptive)
  Owner: Shinya Koike

  When the CPU is free, pick the arrived process with the smallest burst
  and let it finish. Idle if nothing has arrived.
*/

// at = arrival times, bt = burst times. Results go to the lists in shared.js.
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
    // Find the arrived process with the shortest burst.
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
      // nothing here yet, wait for the next arrival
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
      // run it to the end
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
