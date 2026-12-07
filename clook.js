/*
  C-LOOK
  Owner: Josh Albert Mar

  Serve everything in one direction up to the last request (not the end of
  the disk), then jump to the far side and keep going the same way.
  The jump counts as head movement.
*/

// results go to the disk lists in shared.js
function runCLOOK(requests, head, direction) {
  resetDiskData(head);

  let sorted = sortNumbers(requests);
  let jumpAt = 0; // index in the path where the jump lands

  diskSteps.push("Sorted requests: " + sorted.join(", ") + ".");

  if (direction === "up") {
    diskSteps.push("The head starts at " + head + " and moves up, serving every request on the way.");

    // going up, smallest first
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i] >= head) {
        addStop(sorted[i], "");
      }
    }

    // jump to the lowest one and keep going up
    jumpAt = pathCylinders.length;
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i] < head) {
        addStop(sorted[i], "");
      }
    }
  } else {
    diskSteps.push("The head starts at " + head + " and moves down, serving every request on the way.");

    // going down, biggest first
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (sorted[i] <= head) {
        addStop(sorted[i], "");
      }
    }

    // jump to the highest one and keep going down
    jumpAt = pathCylinders.length;
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (sorted[i] > head) {
        addStop(sorted[i], "");
      }
    }
  }

  // label the jump, if there was one
  if (jumpAt < pathCylinders.length) {
    pathNotes[jumpAt] = "Jump (counted)";
    diskSteps.push("After the last request, it jumps to " + pathCylinders[jumpAt] +
      " (the jump is counted) and keeps going the same way.");
  } else {
    diskSteps.push("All requests were on the way, so no jump is needed.");
  }
}
