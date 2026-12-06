/*
  SJF - Shortest Job First (Non-Preemptive)
  Owner: (write the owner's name here)

  How it works:
  1. Look at all the processes that have already arrived.
  2. Pick the one with the shortest burst time.
  3. Let it run until it is finished (it is never interrupted).
  4. If nothing has arrived yet, the CPU is idle until the next arrival.
*/

function runSJF(processes) {
  // Make our own copy so we can mark processes as done.
  let list = [];
  for (let i = 0; i < processes.length; i++) {
    list.push({
      id: processes[i].id,
      name: processes[i].name,
      at: processes[i].at,
      bt: processes[i].bt,
      start: 0,
      ct: 0,
      done: false
    });
  }

  let time = 0;
  let finished = 0;
  let gantt = [];
  let steps = [];

  steps.push("Rule: pick the arrived process with the shortest burst time. " +
    "If two are tied, the earlier arrival goes first, then the lower process number.");

  while (finished < list.length) {
    // Find the best process among the ones that have arrived.
    let chosen = null;
    let readyNames = [];

    for (let i = 0; i < list.length; i++) {
      let p = list[i];
      if (!p.done && p.at <= time) {
        readyNames.push(p.name + " (BT " + p.bt + ")");
        if (chosen === null || comesFirst(p, p.bt, chosen, chosen.bt)) {
          chosen = p;
        }
      }
    }

    if (chosen === null) {
      // Nobody has arrived: the CPU waits for the next arrival.
      let nextArrival = -1;
      for (let i = 0; i < list.length; i++) {
        let p = list[i];
        if (!p.done && (nextArrival === -1 || p.at < nextArrival)) {
          nextArrival = p.at;
        }
      }

      gantt.push({ name: "Idle", start: time, end: nextArrival });
      steps.push("Time " + time + ": no process has arrived yet, so the CPU is idle until time " + nextArrival + ".");
      time = nextArrival;
    } else {
      steps.push("Time " + time + ": ready = " + readyNames.join(", ") + ". " +
        chosen.name + " has the shortest burst time, so it runs from " + time + " to " + (time + chosen.bt) + ".");

      chosen.start = time;
      time = time + chosen.bt;
      chosen.ct = time;
      chosen.done = true;
      finished++;

      gantt.push({ name: chosen.name, start: chosen.start, end: time });
    }
  }

  return { list: list, gantt: gantt, steps: steps };
}
