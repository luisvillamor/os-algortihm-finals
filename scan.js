/*
  SCAN (Elevator) Disk Scheduling
  Owner: (write the owner's name here)

  1. The head moves in one direction and serves every request on the way.
  2. It goes all the way to the end of the disk (0 or N-1).
  3. Then it turns around and serves the rest.
  If nothing is left on the other side, it does not need to turn around.
*/

// Runs SCAN. The answers go into the disk result lists in shared.js.
function runSCAN(requests, head, diskSize, direction) {
  resetDiskData(head);

  let sorted = sortNumbers(requests);
  let lowest = sorted[0];
  let highest = sorted[sorted.length - 1];

  diskSteps.push("Sorted requests: " + sorted.join(", ") + ".");

  if (direction === "up") {
    diskSteps.push("The head starts at " + head + " and moves up, serving every request on the way.");

    // 1. Move up: serve the requests at or above the head, smallest first.
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i] >= head) {
        addStop(sorted[i], "");
      }
    }

    // 2. If there are requests below the head, go to the end and come back down.
    if (lowest < head) {
      // Go to the end of the disk (skip it if the head is already there).
      if (pathCylinders[pathCylinders.length - 1] !== diskSize - 1) {
        addStop(diskSize - 1, "End of disk");
      }

      // Come back down: serve the requests below the head, biggest first.
      for (let i = sorted.length - 1; i >= 0; i--) {
        if (sorted[i] < head) {
          addStop(sorted[i], "");
        }
      }

      diskSteps.push("It goes to the end of the disk (" + (diskSize - 1) + "), turns around and serves the rest on the way down.");
    } else {
      diskSteps.push("No requests are below " + head + ", so it never needs to turn around.");
    }
  } else {
    diskSteps.push("The head starts at " + head + " and moves down, serving every request on the way.");

    // 1. Move down: serve the requests at or below the head, biggest first.
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (sorted[i] <= head) {
        addStop(sorted[i], "");
      }
    }

    // 2. If there are requests above the head, go to 0 and come back up.
    if (highest > head) {
      // Go to the end of the disk (skip it if the head is already there).
      if (pathCylinders[pathCylinders.length - 1] !== 0) {
        addStop(0, "End of disk");
      }

      // Come back up: serve the requests above the head, smallest first.
      for (let i = 0; i < sorted.length; i++) {
        if (sorted[i] > head) {
          addStop(sorted[i], "");
        }
      }

      diskSteps.push("It goes to the end of the disk (0), turns around and serves the rest on the way up.");
    } else {
      diskSteps.push("No requests are above " + head + ", so it never needs to turn around.");
    }
  }
}
