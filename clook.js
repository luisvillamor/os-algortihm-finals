/*
  C-LOOK (Circular LOOK) Disk Scheduling
  Owner: (write the owner's name here)

  How it works:
  1. The head moves in one direction and serves every request on the way.
  2. It stops at the last request in that direction (it does NOT go to the end).
  3. Then it jumps back to the farthest request on the other side
     and keeps moving in the SAME direction.
  The jump is counted in the total head movement.
*/

function runCLOOK(requests, head, direction) {
  // Sort the requests from smallest to largest.
  let sorted = requests.slice();
  sorted.sort(function (a, b) { return a - b; });

  let firstSweep = [];   // served before the jump
  let secondSweep = [];  // served after the jump

  if (direction === "up") {
    // Going up: serve requests >= head from small to big.
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i] >= head) {
        firstSweep.push(sorted[i]);
      }
    }
    // After the jump: start at the lowest request and keep going up.
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i] < head) {
        secondSweep.push(sorted[i]);
      }
    }
  } else {
    // Going down: serve requests <= head from big to small.
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (sorted[i] <= head) {
        firstSweep.push(sorted[i]);
      }
    }
    // After the jump: start at the highest request and keep going down.
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (sorted[i] > head) {
        secondSweep.push(sorted[i]);
      }
    }
  }

  let path = [{ cylinder: head, note: "start" }];
  let explain = [];

  explain.push("Sorted requests: " + sorted.join(", ") + ".");
  if (direction === "up") {
    explain.push("The head starts at " + head + " and moves toward higher cylinders.");
  } else {
    explain.push("The head starts at " + head + " and moves toward 0.");
  }

  // First sweep.
  for (let i = 0; i < firstSweep.length; i++) {
    path.push({ cylinder: firstSweep[i], note: "request" });
  }
  if (firstSweep.length > 0) {
    explain.push("On the way, it serves: " + firstSweep.join(", ") + ". It stops at the last request, not at the end of the disk.");
  } else {
    explain.push("There are no requests in this direction.");
  }

  // Jump to the other side and keep moving in the same direction.
  if (secondSweep.length > 0) {
    path.push({ cylinder: secondSweep[0], note: "jump" });
    for (let i = 1; i < secondSweep.length; i++) {
      path.push({ cylinder: secondSweep[i], note: "request" });
    }
    explain.push("It jumps to " + secondSweep[0] + " (this jump is counted in the head movement) " +
      "and keeps going the same way, serving: " + secondSweep.join(", ") + ".");
  } else {
    explain.push("All requests are served, so the head stops.");
  }

  return { path: path, explain: explain };
}
