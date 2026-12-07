/*
  UI code: pages, input tables, input checks and showing results.
  The algorithms are in their own files.
*/

let currentAlgorithm = "";
let atInputs = [];           // what is typed in the arrival boxes
let btInputs = [];           // burst boxes
let requestInputs = [];      // cylinder boxes


// pages

function showPage(pageId) {
  document.getElementById("menuPage").style.display = "none";
  document.getElementById("aboutPage").style.display = "none";
  document.getElementById("cpuPage").style.display = "none";
  document.getElementById("diskPage").style.display = "none";

  document.getElementById(pageId).style.display = "block";
}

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


// input checks

// must be a whole number between min and max, otherwise add an error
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

function showErrors(elementId, errors) {
  document.getElementById(elementId).innerHTML = "Please fix the following:<br>" + errors.join("<br>");
}

function buildSteps(steps) {
  let html = "<ol>";
  for (let i = 0; i < steps.length; i++) {
    html = html + "<li>" + steps[i] + "</li>";
  }
  html = html + "</ol>";
  return html;
}


// CPU page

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

  // put back what was typed
  for (let i = 0; i < atInputs.length; i++) {
    document.getElementById("at" + i).value = atInputs[i];
    document.getElementById("bt" + i).value = btInputs[i];
  }
}

function addProcess() {
  atInputs.push("");
  btInputs.push("");
  drawCpuTable();
}

function removeProcess(index) {
  atInputs.splice(index, 1);
  btInputs.splice(index, 1);
  drawCpuTable();
}

function clearCpuResults() {
  document.getElementById("cpuError").innerHTML = "";
  document.getElementById("cpuResult").innerHTML = "";
}

// one empty row
function resetCpu() {
  atInputs = [""];
  btInputs = [""];
  drawCpuTable();
  clearCpuResults();
}

// 10 processes, same data for SJF and SRTF so they can be compared
function loadCpuSample() {
  atInputs = ["0", "1", "2", "3", "4", "5", "6", "8", "9", "10"];
  btInputs = ["6", "3", "8", "2", "4", "1", "5", "2", "7", "3"];
  drawCpuTable();
  clearCpuResults();
}

function calculateCpu() {
  clearCpuResults();

  // check inputs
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

  // to numbers
  let at = [];
  let bt = [];
  for (let i = 0; i < atInputs.length; i++) {
    at.push(Number(atInputs[i]));
    bt.push(Number(btInputs[i]));
  }

  // run it
  if (currentAlgorithm === "SJF") {
    runSJF(at, bt);
  } else {
    runSRTF(at, bt);
  }
  computeTimes(at, bt);

  // show it
  document.getElementById("cpuResult").innerHTML = buildCpuResult(at, bt);
}

function buildCpuResult(at, bt) {
  let n = at.length;
  let html = "";

  // steps
  html = html + "<h2>Step-by-Step</h2>";
  html = html + buildSteps(cpuSteps);

  // Gantt chart
  html = html + "<h2>Gantt Chart</h2>";
  html = html + buildGantt();

  // table, formulas are in the headers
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

  // averages
  html = html + "<h2>Averages</h2>";
  html = html + averageLine("Average Turnaround Time", turnaroundTime);
  html = html + averageLine("Average Waiting Time", waitingTime);
  html = html + averageLine("Average Response Time", responseTime);

  // total time = 0 until the last finish
  let endTime = 0;
  for (let i = 0; i < n; i++) {
    if (completionTime[i] > endTime) {
      endTime = completionTime[i];
    }
  }

  // busy time = all bursts added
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

// e.g. Average = (7 + 10) / 2 = 17 / 2 = 8.5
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

// 30px per time unit, start time under each block
function buildGantt() {
  let unitWidth = 30;
  let blocks = "";
  let labels = "";

  for (let i = 0; i < ganttNames.length; i++) {
    let width = (ganttEnds[i] - ganttStarts[i]) * unitWidth;

    let cssClass = "block";
    if (ganttNames[i] === "Idle") {
      cssClass = "block idle";
    }

    blocks = blocks + "<div class='" + cssClass + "' style='width: " + width + "px'>" + ganttNames[i] + "</div>";
    labels = labels + "<div class='time' style='width: " + width + "px'>" + ganttStarts[i] + "</div>";
  }
  labels = labels + "<div class='time'>" + ganttEnds[ganttEnds.length - 1] + "</div>";

  let html = "<div class='gantt-box'>";
  html = html + "<div class='gantt'>" + blocks + "</div>";
  html = html + "<div class='gantt-times'>" + labels + "</div>";
  html = html + "</div>";
  return html;
}


// disk page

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

  // put back what was typed
  for (let i = 0; i < requestInputs.length; i++) {
    document.getElementById("req" + i).value = requestInputs[i];
  }
}

function addRequest() {
  requestInputs.push("");
  drawDiskTable();
}

function removeRequest(index) {
  requestInputs.splice(index, 1);
  drawDiskTable();
}

function clearDiskResults() {
  document.getElementById("diskError").innerHTML = "";
  document.getElementById("diskResult").innerHTML = "";
}

// one empty row, default settings
function resetDisk() {
  requestInputs = [""];
  document.getElementById("diskSize").value = "200";
  document.getElementById("headStart").value = "";
  document.getElementById("direction").value = "up";
  drawDiskTable();
  clearDiskResults();
}

// 20 requests, same data for SCAN and C-LOOK
function loadDiskSample() {
  requestInputs = ["95", "180", "34", "119", "11", "123", "62", "64", "176", "41",
                   "150", "7", "88", "135", "22", "160", "58", "104", "190", "73"];
  document.getElementById("diskSize").value = "200";
  document.getElementById("headStart").value = "50";
  document.getElementById("direction").value = "up";
  drawDiskTable();
  clearDiskResults();
}

function calculateDisk() {
  clearDiskResults();

  let sizeText = document.getElementById("diskSize").value;
  let headText = document.getElementById("headStart").value;
  let direction = document.getElementById("direction").value;

  // disk size first, the other limits depend on it
  let errors = [];
  checkNumber(errors, sizeText, "Disk size", 2, 10000);
  if (errors.length > 0) {
    showErrors("diskError", errors);
    return;
  }
  let diskSize = Number(sizeText);

  // head and requests must be 0 to size - 1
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

  // to numbers
  let head = Number(headText);
  let requests = [];
  for (let i = 0; i < requestInputs.length; i++) {
    requests.push(Number(requestInputs[i]));
  }

  // run it
  if (currentAlgorithm === "SCAN") {
    runSCAN(requests, head, diskSize, direction);
  } else {
    runCLOOK(requests, head, direction);
  }
  computeMovement();

  // show it and draw the graph
  document.getElementById("diskResult").innerHTML = buildDiskResult(requests.length);
  drawHeadPath(diskSize);
}

function buildDiskResult(requestCount) {
  let html = "";

  // steps
  html = html + "<h2>Step-by-Step</h2>";
  html = html + buildSteps(diskSteps);

  // seek sequence
  html = html + "<h2>Order of Service (Seek Sequence)</h2>";
  html = html + "<p>" + pathCylinders.join(" &rarr; ") + "</p>";

  // movement table (move i goes from stop i to i + 1)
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

  // total and average
  let average = totalMovement / requestCount;

  html = html + "<h2>Total and Average</h2>";
  html = html + "<p>Total Head Movement = " + headMoves.join(" + ") + " = <b>" + totalMovement + "</b> cylinders</p>";
  html = html + "<p>Average Seek Distance = total / number of requests = " + totalMovement + " / " + requestCount;
  html = html + " = <b>" + round2(average) + "</b> cylinders</p>";

  // canvas is drawn after the HTML is on the page
  html = html + "<h2>Head Path Graph</h2>";
  html = html + "<canvas id='diskGraph'></canvas>";

  return html;
}

// x = cylinder, y = step order
function drawHeadPath(diskSize) {
  let canvas = document.getElementById("diskGraph");
  let left = 30;
  let width = 630;       // 700px canvas minus margins
  let top = 40;
  let rowHeight = 30;

  canvas.width = 700;
  canvas.height = top + pathCylinders.length * rowHeight;
  let ctx = canvas.getContext("2d");
  ctx.font = "12px Arial";

  // scale on top
  ctx.fillStyle = "black";
  ctx.fillText("0", left - 3, 14);
  ctx.fillText(String(diskSize - 1), left + width - 10, 14);
  ctx.beginPath();
  ctx.moveTo(left, 20);
  ctx.lineTo(left + width, 20);
  ctx.stroke();

  // a dot per stop, joined by lines
  ctx.strokeStyle = "#2f6fd6";
  ctx.lineWidth = 2;

  for (let i = 0; i < pathCylinders.length; i++) {
    let x = left + (pathCylinders[i] / (diskSize - 1)) * width;
    let y = top + i * rowHeight;

    if (i > 0) {
      let prevX = left + (pathCylinders[i - 1] / (diskSize - 1)) * width;
      let prevY = top + (i - 1) * rowHeight;
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    ctx.fillStyle = "#2f6fd6";
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, 2 * Math.PI);
    ctx.fill();

    // cylinder label
    ctx.fillStyle = "black";
    ctx.fillText(String(pathCylinders[i]), x + 7, y + 4);
  }
}
