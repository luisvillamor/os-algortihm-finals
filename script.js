/*
  Page logic: switching pages, the input tables, checking the inputs
  and showing the results. The algorithms themselves are in
  sjf.js, srtf.js, scan.js and clook.js.
*/

let currentAlgorithm = "";
let processes = [];   // each item: { at: "", bt: "" } (what the user typed)
let requests = [];    // each item: "" (cylinder number the user typed)

const UNIT_WIDTH = 30; // pixels per time unit in the Gantt chart


// ================= PAGES =================

function showPage(pageId) {
  let pages = ["menuPage", "aboutPage", "cpuPage", "diskPage"];
  for (let i = 0; i < pages.length; i++) {
    document.getElementById(pages[i]).style.display = "none";
  }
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
    document.getElementById("diskTitle").textContent = "SCAN (Elevator)";
    resetDisk();
    showPage("diskPage");
  } else {
    document.getElementById("diskTitle").textContent = "C-LOOK (Circular LOOK)";
    resetDisk();
    showPage("diskPage");
  }
}


// ================= CHECKING INPUT =================

// Returns an error message, or "" if the text is a valid whole number
// between min and max.
function checkNumber(text, label, min, max) {
  text = text.trim();
  if (text === "") {
    return label + " is empty.";
  }
  let num = Number(text);
  if (isNaN(num)) {
    return label + " must be a number.";
  }
  if (!Number.isInteger(num)) {
    return label + " must be a whole number.";
  }
  if (num < 0) {
    return label + " cannot be negative.";
  }
  if (num < min) {
    return label + " must be at least " + min + ".";
  }
  if (num > max) {
    return label + " must be at most " + max + ".";
  }
  return "";
}

function showErrors(elementId, errors) {
  document.getElementById(elementId).innerHTML = "Please fix the following:<br>" + errors.join("<br>");
}


// ================= CPU PAGE =================

function drawCpuTable() {
  let html = "<tr><th>Process</th><th>Arrival Time (AT)</th><th>Burst Time (BT)</th><th></th></tr>";

  for (let i = 0; i < processes.length; i++) {
    html += "<tr>";
    html += "<td>P" + (i + 1) + "</td>";
    html += "<td><input id='at" + i + "' oninput='processes[" + i + "].at = this.value'></td>";
    html += "<td><input id='bt" + i + "' oninput='processes[" + i + "].bt = this.value'></td>";
    html += "<td><button onclick='removeProcess(" + i + ")'>Remove</button></td>";
    html += "</tr>";
  }
  document.getElementById("cpuTable").innerHTML = html;

  // Put the saved values back into the boxes.
  for (let i = 0; i < processes.length; i++) {
    document.getElementById("at" + i).value = processes[i].at;
    document.getElementById("bt" + i).value = processes[i].bt;
  }
}

function addProcess() {
  processes.push({ at: "", bt: "" });
  drawCpuTable();
}

function removeProcess(index) {
  processes.splice(index, 1);
  drawCpuTable();
}

function resetCpu() {
  processes = [{ at: "", bt: "" }];
  drawCpuTable();
  document.getElementById("cpuError").innerHTML = "";
  document.getElementById("cpuResult").innerHTML = "";
}

// Sample problem. Replace it with the facilitator's practice problem set.
function loadCpuSample() {
  processes = [
    { at: "0", bt: "7" },
    { at: "2", bt: "4" },
    { at: "4", bt: "1" },
    { at: "5", bt: "4" }
  ];
  drawCpuTable();
  document.getElementById("cpuError").innerHTML = "";
  document.getElementById("cpuResult").innerHTML = "";
}

function calculateCpu() {
  let errors = [];
  let list = [];

  if (processes.length === 0) {
    errors.push("Add at least one process.");
  }

  for (let i = 0; i < processes.length; i++) {
    let name = "P" + (i + 1);
    let atError = checkNumber(processes[i].at, name + " Arrival Time", 0, 1000);
    let btError = checkNumber(processes[i].bt, name + " Burst Time", 1, 100);
    if (atError !== "") {
      errors.push(atError);
    }
    if (btError !== "") {
      errors.push(btError);
    }
    list.push({ id: i + 1, name: name, at: Number(processes[i].at), bt: Number(processes[i].bt) });
  }

  if (errors.length > 0) {
    showErrors("cpuError", errors);
    document.getElementById("cpuResult").innerHTML = "";
    return;
  }
  document.getElementById("cpuError").innerHTML = "";

  let result;
  if (currentAlgorithm === "SJF") {
    result = runSJF(list);
  } else {
    result = runSRTF(list);
  }
  let metrics = computeCpuMetrics(result.list, result.gantt);

  document.getElementById("cpuResult").innerHTML = buildCpuResult(result, metrics);
}

function buildCpuResult(result, m) {
  let n = m.rows.length;
  let html = "";

  // Step by step
  html += "<h2>Step-by-Step</h2><ol>";
  for (let i = 0; i < result.steps.length; i++) {
    html += "<li>" + result.steps[i] + "</li>";
  }
  html += "</ol>";

  // Gantt chart
  html += "<h2>Gantt Chart</h2>";
  html += buildGantt(result.gantt);

  // Results table (the formulas are written in the column headers)
  html += "<h2>Results Table</h2>";
  html += "<table><tr>" +
    "<th>Process</th><th>AT</th><th>BT</th><th>First CPU Time</th><th>Completion (CT)</th>" +
    "<th>Turnaround<br>TAT = CT - AT</th>" +
    "<th>Waiting<br>WT = TAT - BT</th>" +
    "<th>Response<br>RT = First CPU - AT</th></tr>";

  let tatList = [];
  let wtList = [];
  let rtList = [];

  for (let i = 0; i < n; i++) {
    let r = m.rows[i];
    html += "<tr>";
    html += "<td>" + r.name + "</td>";
    html += "<td>" + r.at + "</td>";
    html += "<td>" + r.bt + "</td>";
    html += "<td>" + r.start + "</td>";
    html += "<td>" + r.ct + "</td>";
    html += "<td>" + r.tat + "</td>";
    html += "<td>" + r.wt + "</td>";
    html += "<td>" + r.rt + "</td>";
    html += "</tr>";

    tatList.push(r.tat);
    wtList.push(r.wt);
    rtList.push(r.rt);
  }
  html += "</table>";

  // Averages
  html += "<h2>Averages</h2>";
  html += "<p>Average Turnaround Time = (" + tatList.join(" + ") + ") / " + n + " = " + m.totalTat + " / " + n + " = <b>" + round2(m.avgTat) + "</b></p>";
  html += "<p>Average Waiting Time = (" + wtList.join(" + ") + ") / " + n + " = " + m.totalWt + " / " + n + " = <b>" + round2(m.avgWt) + "</b></p>";
  html += "<p>Average Response Time = (" + rtList.join(" + ") + ") / " + n + " = " + m.totalRt + " / " + n + " = <b>" + round2(m.avgRt) + "</b></p>";

  // Utilization and throughput
  html += "<h2>CPU Utilization and Throughput</h2>";
  html += "<p>Total time = " + m.totalTime + " (from 0 until the last process finishes). Busy time = " + m.busyTime +
    " (total time minus idle time).</p>";
  html += "<p>CPU Utilization = busy time / total time x 100 = " + m.busyTime + " / " + m.totalTime + " x 100 = <b>" + round2(m.utilization) + "%</b></p>";
  html += "<p>Throughput = processes / total time = " + n + " / " + m.totalTime + " = <b>" + round2(m.throughput) + "</b> processes per time unit</p>";

  return html;
}

// Draws the Gantt chart. Each block is as wide as its time,
// and the times are written under the start of each block.
function buildGantt(gantt) {
  let html = "<div class='gantt-box'><div class='gantt'>";
  for (let i = 0; i < gantt.length; i++) {
    let width = (gantt[i].end - gantt[i].start) * UNIT_WIDTH;
    let cssClass = "block";
    if (gantt[i].name === "Idle") {
      cssClass = "block idle";
    }
    html += "<div class='" + cssClass + "' style='width: " + width + "px'>" + gantt[i].name + "</div>";
  }
  html += "</div><div class='gantt-times'>";
  for (let i = 0; i < gantt.length; i++) {
    let width = (gantt[i].end - gantt[i].start) * UNIT_WIDTH;
    html += "<div class='time' style='width: " + width + "px'>" + gantt[i].start + "</div>";
  }
  html += "<div class='time'>" + gantt[gantt.length - 1].end + "</div>";
  html += "</div></div>";
  return html;
}


// ================= DISK PAGE =================

function drawDiskTable() {
  let html = "<tr><th>Request</th><th>Cylinder</th><th></th></tr>";

  for (let i = 0; i < requests.length; i++) {
    html += "<tr>";
    html += "<td>" + (i + 1) + "</td>";
    html += "<td><input id='req" + i + "' oninput='requests[" + i + "] = this.value'></td>";
    html += "<td><button onclick='removeRequest(" + i + ")'>Remove</button></td>";
    html += "</tr>";
  }
  document.getElementById("diskTable").innerHTML = html;

  // Put the saved values back into the boxes.
  for (let i = 0; i < requests.length; i++) {
    document.getElementById("req" + i).value = requests[i];
  }
}

function addRequest() {
  requests.push("");
  drawDiskTable();
}

function removeRequest(index) {
  requests.splice(index, 1);
  drawDiskTable();
}

function resetDisk() {
  requests = [""];
  document.getElementById("diskSize").value = "200";
  document.getElementById("headStart").value = "";
  document.getElementById("direction").value = "up";
  drawDiskTable();
  document.getElementById("diskError").innerHTML = "";
  document.getElementById("diskResult").innerHTML = "";
}

// Sample problem. Replace it with the facilitator's practice problem set.
function loadDiskSample() {
  requests = ["98", "183", "37", "122", "14", "124", "65", "67"];
  document.getElementById("diskSize").value = "200";
  document.getElementById("headStart").value = "53";
  drawDiskTable();
  document.getElementById("diskError").innerHTML = "";
  document.getElementById("diskResult").innerHTML = "";
}

function calculateDisk() {
  let errors = [];
  let sizeText = document.getElementById("diskSize").value;
  let headText = document.getElementById("headStart").value;
  let direction = document.getElementById("direction").value;

  // The disk size must be valid first, because the other checks use it.
  let sizeError = checkNumber(sizeText, "Disk size", 2, 10000);
  if (sizeError !== "") {
    showErrors("diskError", [sizeError]);
    document.getElementById("diskResult").innerHTML = "";
    return;
  }
  let diskSize = Number(sizeText);
  let maxCylinder = diskSize - 1;

  let headError = checkNumber(headText, "Starting head position", 0, maxCylinder);
  if (headError !== "") {
    errors.push(headError);
  }

  if (requests.length === 0) {
    errors.push("Add at least one request.");
  }

  let list = [];
  for (let i = 0; i < requests.length; i++) {
    let reqError = checkNumber(requests[i], "Request " + (i + 1), 0, maxCylinder);
    if (reqError !== "") {
      errors.push(reqError);
    }
    list.push(Number(requests[i]));
  }

  if (errors.length > 0) {
    showErrors("diskError", errors);
    document.getElementById("diskResult").innerHTML = "";
    return;
  }
  document.getElementById("diskError").innerHTML = "";

  let head = Number(headText);
  let result;
  if (currentAlgorithm === "SCAN") {
    result = runSCAN(list, head, diskSize, direction);
  } else {
    result = runCLOOK(list, head, direction);
  }
  let metrics = computeDiskMetrics(result.path, list.length);

  document.getElementById("diskResult").innerHTML = buildDiskResult(result, metrics, list.length);
  drawHeadPath(result.path, diskSize);
}

function buildDiskResult(result, m, requestCount) {
  let html = "";

  // Step by step
  html += "<h2>Step-by-Step</h2><ol>";
  for (let i = 0; i < result.explain.length; i++) {
    html += "<li>" + result.explain[i] + "</li>";
  }
  html += "</ol>";

  // Seek sequence
  let sequence = [];
  for (let i = 0; i < result.path.length; i++) {
    sequence.push(result.path[i].cylinder);
  }
  html += "<h2>Order of Service (Seek Sequence)</h2>";
  html += "<p>" + sequence.join(" &rarr; ") + "</p>";

  // Movement table
  html += "<h2>Head Movement per Step</h2>";
  html += "<table><tr><th>Step</th><th>From</th><th>To</th><th>Movement<br>|To - From|</th><th>Note</th></tr>";
  let moves = [];
  for (let i = 0; i < m.steps.length; i++) {
    let s = m.steps[i];
    let note = "";
    if (s.note === "end of disk") {
      note = "End of disk (not a request)";
    } else if (s.note === "jump") {
      note = "Jump (counted)";
    }
    html += "<tr>";
    html += "<td>" + (i + 1) + "</td>";
    html += "<td>" + s.from + "</td>";
    html += "<td>" + s.to + "</td>";
    html += "<td>|" + s.to + " - " + s.from + "| = " + s.move + "</td>";
    html += "<td>" + note + "</td>";
    html += "</tr>";
    moves.push(s.move);
  }
  html += "</table>";

  // Totals
  html += "<h2>Total and Average</h2>";
  html += "<p>Total Head Movement = " + moves.join(" + ") + " = <b>" + m.total + "</b> cylinders</p>";
  html += "<p>Average Seek Distance = total / number of requests = " + m.total + " / " + requestCount + " = <b>" + round2(m.average) + "</b> cylinders</p>";

  // Graph
  html += "<h2>Head Path Graph</h2>";
  html += "<canvas id='diskGraph'></canvas>";

  return html;
}

// Draws the head's path: left-right is the cylinder number,
// top-to-bottom is the order of the steps.
function drawHeadPath(path, diskSize) {
  let canvas = document.getElementById("diskGraph");
  let left = 30;
  let right = 40;
  let top = 30;
  let rowHeight = 30;

  canvas.width = 700;
  canvas.height = top + path.length * rowHeight;

  let ctx = canvas.getContext("2d");
  let usableWidth = canvas.width - left - right;
  ctx.font = "12px Arial";
  ctx.fillStyle = "black";
  ctx.strokeStyle = "black";

  // Cylinder scale at the top: 0 on the left, last cylinder on the right.
  ctx.beginPath();
  ctx.moveTo(left, 20);
  ctx.lineTo(left + usableWidth, 20);
  ctx.stroke();
  ctx.fillText("0", left - 3, 14);
  ctx.fillText(String(diskSize - 1), left + usableWidth - 10, 14);

  // The path itself (in blue).
  ctx.strokeStyle = "#2f6fd6";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < path.length; i++) {
    let x = left + (path[i].cylinder / (diskSize - 1)) * usableWidth;
    let y = top + i * rowHeight + 10;
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();

  // A dot and a number at every stop.
  for (let i = 0; i < path.length; i++) {
    let x = left + (path[i].cylinder / (diskSize - 1)) * usableWidth;
    let y = top + i * rowHeight + 10;
    ctx.fillStyle = "#2f6fd6";
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = "black";
    ctx.fillText(String(path[i].cylinder), x + 7, y + 4);
  }
}
