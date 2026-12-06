/*
  SRTF - Shortest Remaining Time First (Preemptive)
  Owner: (write the owner's name here)

  How it works:
  1. Go through time one unit at a time.
  2. At every time unit, look at the processes that have arrived
     and are not finished.
  3. Run the one with the shortest remaining time for 1 unit.
  4. A running process is only stopped (preempted) if another process
     has a remaining time that is STRICTLY smaller.
*/

function runSRTF(processes) {
  // Make our own copy and keep track of the time each process has left.
  let list = [];
  for (let i = 0; i < processes.length; i++) {
    list.push({
      id: processes[i].id,
      name: processes[i].name,
      at: processes[i].at,
      bt: processes[i].bt,
      remaining: processes[i].bt,
      started: false,
      start: 0,
      ct: 0
    });
  }

  let time = 0;
  let finished = 0;
  let gantt = [];
  let steps = [];
  let running = null;

  steps.push("Rule: at every time unit, run the arrived process with the shortest remaining time. " +
    "If two are tied, the earlier arrival goes first, then the lower process number. " +
    "A running process is only preempted by a process with a strictly shorter remaining time.");

  while (finished < list.length) {
    // Find the best process among the ones that have arrived.
    let chosen = null;
    let readyNames = [];

    for (let i = 0; i < list.length; i++) {
      let p = list[i];
      if (p.remaining > 0 && p.at <= time) {
        readyNames.push(p.name + " (" + p.remaining + " left)");
        if (chosen === null || comesFirst(p, p.remaining, chosen, chosen.remaining)) {
          chosen = p;
        }
      }
    }

    // Nobody is ready: the CPU is idle for this time unit.
    if (chosen === null) {
      if (gantt.length === 0 || gantt[gantt.length - 1].name !== "Idle") {
        steps.push("Time " + time + ": no process is ready, so the CPU is idle.");
      }
      addToGantt(gantt, "Idle", time);
      time++;
      running = null;
      continue;
    }

    // Keep the running process unless the new one is STRICTLY shorter.
    if (running !== null && running.remaining > 0 && chosen.remaining >= running.remaining) {
      chosen = running;
    }

    // Explain only when the CPU switches to a different process.
    if (chosen !== running) {
      let message = "Time " + time + ": ready = " + readyNames.join(", ") + ". " +
        chosen.name + " has the shortest remaining time, so it runs.";
      if (running !== null && running.remaining > 0) {
        message = message + " " + running.name + " is preempted (stopped) because " + chosen.name + " is shorter.";
      }
      steps.push(message);
    }

    // Remember the first time this process got the CPU (for response time).
    if (!chosen.started) {
      chosen.started = true;
      chosen.start = time;
    }

    // Run it for 1 time unit.
    addToGantt(gantt, chosen.name, time);
    chosen.remaining--;
    time++;
    running = chosen;

    if (chosen.remaining === 0) {
      chosen.ct = time;
      finished++;
      steps.push("Time " + time + ": " + chosen.name + " finishes.");
    }
  }

  return { list: list, gantt: gantt, steps: steps };
}

// Adds 1 time unit to the Gantt chart. If the same process (or Idle)
// was already running, its block just gets longer.
function addToGantt(gantt, name, time) {
  if (gantt.length > 0 && gantt[gantt.length - 1].name === name) {
    gantt[gantt.length - 1].end = time + 1;
  } else {
    gantt.push({ name: name, start: time, end: time + 1 });
  }
}
