/*
  SCAN
  Owner: Carlito Luis Villamor

  Serve everything in one direction, go to the end of the disk (0 or N-1),
  then turn back for the rest. No need to turn if nothing is left behind.
*/

// results go to the disk lists in shared.js
function runSCAN(requests, head, diskSize, direction) {
  resetDiskData(head);

  let sorted = sortNumbers(requests);
  let lowest = sorted[0];
  let highest = sorted[sorted.length - 1];

  diskSteps.push("Sorted requests: " + sorted.join(", ") + ".");

  if (direction === "up") {
    diskSteps.push("The head starts at " + head + " and moves up, serving every request on the way.");

    // going up, smallest first
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i] >= head) {
        addStop(sorted[i], "");
      }
    }

    // anything below? go to the end first
    if (lowest < head) {
      // skip if we are already at the end
      if (pathCylinders[pathCylinders.length - 1] !== diskSize - 1) {
        addStop(diskSize - 1, "End of disk");
      }

      // then back down, biggest first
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

    // going down, biggest first
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (sorted[i] <= head) {
        addStop(sorted[i], "");
      }
    }

    // anything above? go to 0 first
    if (highest > head) {
      // skip if we are already at 0
      if (pathCylinders[pathCylinders.length - 1] !== 0) {
        addStop(0, "End of disk");
      }

      // then back up, smallest first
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
