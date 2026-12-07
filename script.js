/*
  script.js
  Everything the user sees: switching pages, the input tables,
  checking the inputs and showing the results.
  The algorithms themselves are in sjf.js, srtf.js, scan.js and clook.js.
*/

let currentAlgorithm = "";   // "SJF", "SRTF", "SCAN" or "CLOOK"
let atInputs = [];           // what was typed in each Arrival Time box
let btInputs = [];           // what was typed in each Burst Time box
let requestInputs = [];      // what was typed in each Cylinder box


// ========== PAGES ==========

// Shows one page and hides the others.
function showPage(pageId) {
  document.getElementById("menuPage").style.display = "none";
  document.getElementById("aboutPage").style.display = "none";
  document.getElementById("cpuPage").style.display = "none";
  document.getElementById("diskPage").style.display = "none";

  document.getElementById(pageId).style.display = "block";
}

// Opens the page of the algorithm that was clicked.
function openAlgorithm(name) {
  currentAlgorithm = name;

  if (name === "SJF") {
    document.getElementById("cpuTitle").textContent = "SJF - Shortest Job First (Non-Preemptive)";
    resetCpu();
    showPage("cpuPage");
  } else if (name === "SRTF") {
    document.getElementById("cpuTitle").textContent = "SRTF - Shortest Remaining Time First (Preemptive)";
    resetCpu();
    showPage("cpuPage");
  } else if (name === "SCAN") {
    document.getElementById("diskTitle").textContent = "SCAN";
    resetDisk();
    showPage("diskPage");
  } else if (name === "CLOOK") {
    document.getElementById("diskTitle").textContent = "C-LOOK (Circular LOOK)";
    resetDisk();
    showPage("diskPage");
  }
}


// ========== CHECKING INPUT ==========

// Checks that the text is a whole number from min to max.
// If it is not, a message is added to the errors list.
function checkNumber(errors, text, label, min, max) {
  text = text.trim();
  let number = Number(text);

  if (text === "") {
    errors.push(label + " is empty.");
  } else if (isNaN(number)) {
    errors.push(label + " must be a number.");
  } else if (Number.isInteger(number) === false) {
    errors.push(label + " must be a whole number.");
  } else if (number < 0) {
    errors.push(label + " cannot be negative.");
  } else if (number < min || number > max) {
    errors.push(label + " must be from " + min + " to " + max + ".");
  }
}

// Shows the list of error messages.
function showErrors(elementId, errors) {
  document.getElementById(elementId).innerHTML = "Please fix the following:<br>" + errors.join("<br>");
}

// Turns a list of steps into a numbered list.
function buildSteps(steps) {
  let html = "<ol>";
  for (let i = 0; i < steps.length; i++) {
    html = html + "<li>" + steps[i] + "</li>";
  }
  html = html + "</ol>";
  return html;
}


// ========== CPU PAGE ==========

// Draws the process table.
function drawCpuTable() {
  let html = "<tr><th>Process</th><th>Arrival Time (AT)</th><th>Burst Time (BT)</th><th></th></tr>";

  for (let i = 0; i < atInputs.length; i++) {
    html = html + "<tr>";
    html = html + "<td>P" + (i + 1) + "</td>";
    html = html + "<td><input id='at" + i + "' oninput='atInputs[" + i + "] = this.value'></td>";
    html = html + "<td><input id='bt" + i + "' oninput='btInputs[" + i + "] = this.value'></td>";
    html = html + "<td><button onclick='removeProcess(" + i + ")'>Remove</button></td>";
    html = html + "</tr>";
  }
  document.getElementById("cpuTable").innerHTML = html;

  // Put the typed values back into the boxes.
  for (let i = 0; i < atInputs.length; i++) {
    document.getElementById("at" + i).value = atInputs[i];
    document.getElementById("bt" + i).value = btInputs[i];
  }
}

// Adds an empty row.
function addProcess() {
  atInputs.push("");
  btInputs.push("");
  drawCpuTable();
}

// Removes one row.
function removeProcess(index) {
  atInputs.splice(index, 1);
  btInputs.splice(index, 1);
  drawCpuTable();
}

// Clears the error message and the results.
function clearCpuResults() {
  document.getElementById("cpuError").innerHTML = "";
  document.getElementById("cpuResult").innerHTML = "";
}

// Goes back to one empty row.
function resetCpu() {
  atInputs = [""];
  btInputs = [""];
  drawCpuTable();
  clearCpuResults();
}

// Fills in a sample problem. Replace it with the facilitator's practice problem.
function loadCpuSample() {
  atInputs = ["0", "2", "4", "5"];
  btInputs = ["7", "4", "1", "4"];
  drawCpuTable();
  clearCpuResults();
}

// Checks the inputs, runs SJF or SRTF and shows the results.
function calculateCpu() {
  clearCpuResults();

  // 1. Check the inputs.
  let errors = [];
  if (atInputs.length === 0) {
    errors.push("Add at least one process.");
  }
  for (let i = 0; i < atInputs.length; i++) {
    checkNumber(errors, atInputs[i], "P" + (i + 1) + " Arrival Time", 0, 1000);
    checkNumber(errors, btInputs[i], "P" + (i + 1) + " Burst Time", 1, 100);
  }
  if (errors.length > 0) {
    showErrors("cpuError", errors);
    return;
  }

  // 2. Turn the text into numbers.
  let at = [];
  let bt = [];
  for (let i = 0; i < atInputs.length; i++) {
    at.push(Number(atInputs[i]));
    bt.push(Number(btInputs[i]));
  }

  // 3. Run the algorithm, then work out TAT, WT and RT.
  if (currentAlgorithm === "SJF") {
    runSJF(at, bt);
  } else {
    runSRTF(at, bt);
  }
  computeTimes(at, bt);

  // 4. Show the results.
  document.getElementById("cpuResult").innerHTML = buildCpuResult(at, bt);
}

// Builds the CPU results: steps, Gantt chart, table, averages and utilization.
function buildCpuResult(at, bt) {
  let n = at.length;
  let html = "";

  // Step by step.
  html = html + "<h2>Step-by-Step</h2>";
  html = html + buildSteps(cpuSteps);

  // Gantt chart.
  html = html + "<h2>Gantt Chart</h2>";
  html = html + buildGantt();

  // Results table (the formulas are in the column headers).
  html = html + "<h2>Results Table</h2>";
  html = html + "<table><tr>";
  html = html + "<th>Process</th><th>AT</th><th>BT</th><th>First CPU Time</th><th>Completion (CT)</th>";
  html = html + "<th>Turnaround<br>TAT = CT - AT</th>";
  html = html + "<th>Waiting<br>WT = TAT - BT</th>";
  html = html + "<th>Response<br>RT = First CPU - AT</th>";
  html = html + "</tr>";

  for (let i = 0; i < n; i++) {
    html = html + "<tr>";
    html = html + "<td>P" + (i + 1) + "</td>";
    html = html + "<td>" + at[i] + "</td>";
    html = html + "<td>" + bt[i] + "</td>";
    html = html + "<td>" + startTime[i] + "</td>";
    html = html + "<td>" + completionTime[i] + "</td>";
    html = html + "<td>" + turnaroundTime[i] + "</td>";
    html = html + "<td>" + waitingTime[i] + "</td>";
    html = html + "<td>" + responseTime[i] + "</td>";
    html = html + "</tr>";
  }
  html = html + "</table>";

  // Averages.
  html = html + "<h2>Averages</h2>";
  html = html + averageLine("Average Turnaround Time", turnaroundTime);
  html = html + averageLine("Average Waiting Time", waitingTime);
  html = html + averageLine("Average Response Time", responseTime);

  // Total time = from 0 until the last process finishes.
  let endTime = 0;
  for (let i = 0; i < n; i++) {
    if (completionTime[i] > endTime) {
      endTime = completionTime[i];
    }
  }

  // Busy time = the sum of all burst times.
  let busyTime = 0;
  for (let i = 0; i < n; i++) {
    busyTime = busyTime + bt[i];
  }

  let utilization = busyTime / endTime * 100;
  let throughput = n / endTime;

  html = html + "<h2>CPU Utilization and Throughput</h2>";
  html = html + "<p>Total time = " + endTime + " (from 0 until the last process finishes). ";
  html = html + "Busy time = " + busyTime + " (sum of all burst times).</p>";
  html = html + "<p>CPU Utilization = busy time / total time x 100 = " + busyTime + " / " + endTime;
  html = html + " x 100 = <b>" + round2(utilization) + "%</b></p>";
  html = html + "<p>Throughput = processes / total time = " + n + " / " + endTime;
  html = html + " = <b>" + round2(throughput) + "</b> processes per time unit</p>";

  return html;
}

// Writes one average line. Example: "Average = (7 + 10) / 2 = 17 / 2 = 8.5"
function averageLine(label, values) {
  let total = 0;
  for (let i = 0; i < values.length; i++) {
    total = total + values[i];
  }
  let n = values.length;
  let average = total / n;

  return "<p>" + label + " = (" + values.join(" + ") + ") / " + n + " = " + total + " / " + n +
    " = <b>" + round2(average) + "</b></p>";
}

// Draws the Gantt chart. Each block is as wide as its time (30px per time unit).
// The start time is written under each block, and the end time at the end.
// If a block has a ready queue (SRTF), its names are listed under the start time.
function buildGantt() {
  let unitWidth = 30;
  let blocks = "";
  let labels = "";
  let queues = "";
  let hasQueue = false;

  for (let i = 0; i < ganttNames.length; i++) {
    let width = (ganttEnds[i] - ganttStarts[i]) * unitWidth;

    let cssClass = "block";
    if (ganttNames[i] === "Idle") {
      cssClass = "block idle";
    }

    blocks = blocks + "<div class='" + cssClass + "' style='width: " + width + "px'>" + ganttNames[i] + "</div>";
    labels = labels + "<div class='time' style='width: " + width + "px'>" + ganttStarts[i] + "</div>";

    if (ganttQueues[i].length > 0) {
      hasQueue = true;
    }
    queues = queues + "<div class='time' style='width: " + width + "px'>" + ganttQueues[i].join("<br>") + "</div>";
  }
  labels = labels + "<div class='time'>" + ganttEnds[ganttEnds.length - 1] + "</div>";

  let html = "<div class='gantt-box'>";
  html = html + "<div class='gantt'>" + blocks + "</div>";
  html = html + "<div class='gantt-times'>" + labels + "</div>";
  if (hasQueue) {
    html = html + "<div class='gantt-times queue'>" + queues + "</div>";
  }
  html = html + "</div>";
  return html;
}


// ========== DISK PAGE ==========

// Draws the request table.
function drawDiskTable() {
  let html = "<tr><th>Request</th><th>Cylinder</th><th></th></tr>";

  for (let i = 0; i < requestInputs.length; i++) {
    html = html + "<tr>";
    html = html + "<td>" + (i + 1) + "</td>";
    html = html + "<td><input id='req" + i + "' oninput='requestInputs[" + i + "] = this.value'></td>";
    html = html + "<td><button onclick='removeRequest(" + i + ")'>Remove</button></td>";
    html = html + "</tr>";
  }
  document.getElementById("diskTable").innerHTML = html;

  // Put the typed values back into the boxes.
  for (let i = 0; i < requestInputs.length; i++) {
    document.getElementById("req" + i).value = requestInputs[i];
  }
}

// Adds an empty row.
function addRequest() {
  requestInputs.push("");
  drawDiskTable();
}

// Removes one row.
function removeRequest(index) {
  requestInputs.splice(index, 1);
  drawDiskTable();
}

// Clears the error message and the results.
function clearDiskResults() {
  document.getElementById("diskError").innerHTML = "";
  document.getElementById("diskResult").innerHTML = "";
}

// Goes back to one empty row and the default settings.
function resetDisk() {
  requestInputs = [""];
  document.getElementById("diskSize").value = "200";
  document.getElementById("headStart").value = "";
  document.getElementById("direction").value = "up";
  drawDiskTable();
  clearDiskResults();
}

// Fills in a sample problem. Replace it with the facilitator's practice problem.
function loadDiskSample() {
  if (currentAlgorithm === "SCAN") {
    requestInputs = ["95", "180", "34", "119", "11", "123", "62", "64", "176", "41",
                     "150", "7", "88", "135", "22", "160", "58", "104", "190", "73"];
    document.getElementById("diskSize").value = "200";
    document.getElementById("headStart").value = "50";
    document.getElementById("direction").value = "up";
  } else {
    requestInputs = ["98", "183", "37", "122", "14", "124", "65", "67"];
    document.getElementById("diskSize").value = "200";
    document.getElementById("headStart").value = "53";
  }
  drawDiskTable();
  clearDiskResults();
}

// Checks the inputs, runs SCAN or C-LOOK and shows the results.
function calculateDisk() {
  clearDiskResults();

  let sizeText = document.getElementById("diskSize").value;
  let headText = document.getElementById("headStart").value;
  let direction = document.getElementById("direction").value;

  // 1. Check the disk size first, because the other checks need it.
  let errors = [];
  checkNumber(errors, sizeText, "Disk size", 2, 10000);
  if (errors.length > 0) {
    showErrors("diskError", errors);
    return;
  }
  let diskSize = Number(sizeText);

  // 2. Check the head and the requests (they must be from 0 to size - 1).
  checkNumber(errors, headText, "Starting head position", 0, diskSize - 1);
  if (requestInputs.length === 0) {
    errors.push("Add at least one request.");
  }
  for (let i = 0; i < requestInputs.length; i++) {
    checkNumber(errors, requestInputs[i], "Request " + (i + 1), 0, diskSize - 1);
  }
  if (errors.length > 0) {
    showErrors("diskError", errors);
    return;
  }

  // 3. Turn the text into numbers.
  let head = Number(headText);
  let requests = [];
  for (let i = 0; i < requestInputs.length; i++) {
    requests.push(Number(requestInputs[i]));
  }

  // 4. Run the algorithm, then work out the head movement.
  if (currentAlgorithm === "SCAN") {
    runSCAN(requests, head, diskSize, direction);
  } else {
    runCLOOK(requests, head, direction);
  }
  computeMovement();

  // 5. Show the results and draw the graph.
  document.getElementById("diskResult").innerHTML = buildDiskResult(requests.length);
  drawHeadPath(diskSize);
}

// Builds the disk results: steps, seek sequence, movement table, total and average.
function buildDiskResult(requestCount) {
  let html = "";

  // Step by step.
  html = html + "<h2>Step-by-Step</h2>";
  html = html + buildSteps(diskSteps);

  // Seek sequence.
  html = html + "<h2>Order of Service (Seek Sequence)</h2>";
  html = html + "<p>" + pathCylinders.join(" &rarr; ") + "</p>";

  // Movement table. Step i goes from stop i to stop i + 1.
  html = html + "<h2>Head Movement per Step</h2>";
  html = html + "<table><tr><th>Step</th><th>From</th><th>To</th><th>Movement<br>|To - From|</th><th>Note</th></tr>";

  for (let i = 0; i < headMoves.length; i++) {
    let from = pathCylinders[i];
    let to = pathCylinders[i + 1];
    html = html + "<tr>";
    html = html + "<td>" + (i + 1) + "</td>";
    html = html + "<td>" + from + "</td>";
    html = html + "<td>" + to + "</td>";
    html = html + "<td>|" + to + " - " + from + "| = " + headMoves[i] + "</td>";
    html = html + "<td>" + pathNotes[i + 1] + "</td>";
    html = html + "</tr>";
  }
  html = html + "</table>";

  // Total and average.
  let average = totalMovement / requestCount;

  html = html + "<h2>Total and Average</h2>";
  html = html + "<p>Total Head Movement = " + headMoves.join(" + ") + " = <b>" + totalMovement + "</b> cylinders</p>";
  html = html + "<p>Average Seek Distance = total / number of requests = " + totalMovement + " / " + requestCount;
  html = html + " = <b>" + round2(average) + "</b> cylinders</p>";

  // Graph (drawn after this HTML is on the page).
  html = html + "<h2>Head Path Graph</h2>";
  html = html + "<canvas id='diskGraph'></canvas>";

  return html;
}

// Draws the head's path. Left to right = cylinder number. Top to bottom = step order.
function drawHeadPath(diskSize) {
  let canvas = document.getElementById("diskGraph");
  let left = 30;
  let width = 630;       // drawing width (the canvas is 700 wide)
  let top = 40;
  let rowHeight = 30;

  canvas.width = 700;
  canvas.height = top + pathCylinders.length * rowHeight;
  let ctx = canvas.getContext("2d");
  ctx.font = "12px Arial";

  // Scale at the top: 0 on the left, the last cylinder on the right.
  ctx.fillStyle = "black";
  ctx.fillText("0", left - 3, 14);
  ctx.fillText(String(diskSize - 1), left + width - 10, 14);
  ctx.beginPath();
  ctx.moveTo(left, 20);
  ctx.lineTo(left + width, 20);
  ctx.stroke();

  // One dot per stop, with a blue line from the previous stop.
  ctx.strokeStyle = "#2f6fd6";
  ctx.lineWidth = 2;

  for (let i = 0; i < pathCylinders.length; i++) {
    let x = left + (pathCylinders[i] / (diskSize - 1)) * width;
    let y = top + i * rowHeight;

    // Line from the previous stop.
    if (i > 0) {
      let prevX = left + (pathCylinders[i - 1] / (diskSize - 1)) * width;
      let prevY = top + (i - 1) * rowHeight;
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    // Dot.
    ctx.fillStyle = "#2f6fd6";
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, 2 * Math.PI);
    ctx.fill();

    // Cylinder number next to the dot.
    ctx.fillStyle = "black";
    ctx.fillText(String(pathCylinders[i]), x + 7, y + 4);
  }
}
