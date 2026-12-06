/*
  C-LOOK (Circular LOOK) Disk Scheduling
  Owner: (write the owner's name here)

  1. The head moves in one direction and serves every request on the way.
  2. It stops at the last request (it does NOT go to the end of the disk).
  3. It jumps to the farthest request on the other side and keeps
     moving in the SAME direction. The jump counts as head movement.
*/

// Runs C-LOOK. The answers go into the disk result lists in shared.js.
function runCLOOK(requests, head, direction) {
  resetDiskData(head);

  let sorted = sortNumbers(requests);
  let jumpAt = 0; // the spot in the path where the jump lands

  diskSteps.push("Sorted requests: " + sorted.join(", ") + ".");

  if (direction === "up") {
    diskSteps.push("The head starts at " + head + " and moves up, serving every request on the way.");

    // 1. Move up: serve the requests at or above the head, smallest first.
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i] >= head) {
        addStop(sorted[i], "");
      }
    }

    // 2. Jump to the lowest request below the head and keep moving up.
    jumpAt = pathCylinders.length;
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i] < head) {
        addStop(sorted[i], "");
      }
    }
  } else {
    diskSteps.push("The head starts at " + head + " and moves down, serving every request on the way.");

    // 1. Move down: serve the requests at or below the head, biggest first.
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (sorted[i] <= head) {
        addStop(sorted[i], "");
      }
    }

    // 2. Jump to the highest request above the head and keep moving down.
    jumpAt = pathCylinders.length;
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (sorted[i] > head) {
        addStop(sorted[i], "");
      }
    }
  }

  // Mark the jump (only if there was one).
  if (jumpAt < pathCylinders.length) {
    pathNotes[jumpAt] = "Jump (counted)";
    diskSteps.push("After the last request, it jumps to " + pathCylinders[jumpAt] +
      " (the jump is counted) and keeps going the same way.");
  } else {
    diskSteps.push("All requests were on the way, so no jump is needed.");
  }
}
