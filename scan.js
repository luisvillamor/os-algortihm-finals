/*
  SCAN (Elevator) Disk Scheduling
  Owner: (write the owner's name here)

  How it works:
  1. The head moves in one direction and serves every request on the way.
  2. It keeps going until the physical end of the disk (0 or N-1).
  3. Then it turns around and serves the remaining requests.
  If there are no requests left on the other side, the head stops
  after its last request (it does not need to go to the end).
*/

function runSCAN(requests, head, diskSize, direction) {
  // Sort the requests from smallest to largest.
  let sorted = requests.slice();
  sorted.sort(function (a, b) { return a - b; });

  let firstSweep = [];   // served before turning around
  let secondSweep = [];  // served after turning around
  let end;

  if (direction === "up") {
    // Going up: serve requests >= head from small to big.
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i] >= head) {
        firstSweep.push(sorted[i]);
      }
    }
    // After turning around: serve requests < head from big to small.
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (sorted[i] < head) {
        secondSweep.push(sorted[i]);
      }
    }
    end = diskSize - 1;
  } else {
    // Going down: serve requests <= head from big to small.
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (sorted[i] <= head) {
        firstSweep.push(sorted[i]);
      }
    }
    // After turning around: serve requests > head from small to big.
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i] > head) {
        secondSweep.push(sorted[i]);
      }
    }
    end = 0;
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
    explain.push("On the way, it serves: " + firstSweep.join(", ") + ".");
  } else {
    explain.push("There are no requests in this direction.");
  }

  // Turn around only if there are still requests on the other side.
  if (secondSweep.length > 0) {
    let current = path[path.length - 1].cylinder;
    if (current !== end) {
      path.push({ cylinder: end, note: "end of disk" });
      explain.push("SCAN keeps going to the end of the disk (cylinder " + end + ") before turning around.");
    }
    for (let i = 0; i < secondSweep.length; i++) {
      path.push({ cylinder: secondSweep[i], note: "request" });
    }
    explain.push("It turns around and serves: " + secondSweep.join(", ") + ".");
  } else {
    explain.push("All requests are served, so the head stops.");
  }

  return { path: path, explain: explain };
}
