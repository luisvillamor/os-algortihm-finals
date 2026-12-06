<!--
DRAFT STATUS (delete this block before final submission)
- Written before the program exists. Items marked [TODO] depend on the code, the
  facilitator's practice problems, or group details and must be filled in later.
- Members, algorithms and roles confirmed by the group (see the cover table).
- Assumed disk conventions: the jump of C-LOOK and the trip to the disk end in SCAN
  are COUNTED as head movement; average seek = total movement / number of requests.
  Confirm with the facilitator before the hand-solved problems are finalized.
- Target format for submission: PDF, Letter size, 11 pt, numbered pages, captioned figures.
-->

# CPU and Disk Scheduling Simulator

**Course and section:** ICS26012 Operating Systems, 3-ITD
**Group number:** [TODO]
**Date:** [TODO]

| Member | Assigned algorithm | Coordination role |
|---|---|---|
| Carlito Luis Villamor | SCAN (Elevator) | Leader |
| Shinya Koike | SJF (Shortest Job First, non-preemptive) | Testing Lead |
| Adrian Joseph Salim | SRTF (Shortest Remaining Time First, preemptive) | Documentation Lead |
| Josh Albert Mar | C-LOOK (Circular LOOK) | Video Lead |

---

## Table of Contents

- I. Introduction
- II. Discussion of the Algorithms
  - A. SJF
  - B. SRTF
  - C. Comparison of the CPU algorithms
  - D. SCAN
  - E. C-LOOK
  - F. Comparison of the disk algorithms
- III. Comprehensive User Manual
- IV. Summary and Conclusion
- References
- Appendix A. Contribution Matrix
- Appendix B. Hand-Solved Problems
- Appendix C. Test Log
- Appendix D. Tool Declaration

(The page numbers are added when the document is exported to PDF.)

---

## I. Introduction

### 1.1 CPU scheduling

A computer usually has more ready processes than CPU cores. The CPU scheduler is the part of the operating system that decides which ready process runs next. Its decisions affect how busy the CPU stays (utilization), how many processes finish per unit of time (throughput), and how long each process waits (turnaround, waiting and response time) [1]. A scheduler can be non-preemptive, where a running process keeps the CPU until it finishes, or preemptive, where the OS can take the CPU away when a better candidate arrives.

### 1.2 Disk scheduling

On a hard disk, the time to serve a request is dominated by the seek time, which is the time the read/write head needs to move to the requested cylinder. When many requests are waiting, the order in which they are served changes the total head movement. Disk scheduling algorithms choose that order to lower the total movement and the average seek, while staying fair and avoiding starvation of far-away requests [1].

### 1.3 Purpose and scope of the project

The purpose of this project is to build a simulator that runs two CPU scheduling algorithms and two disk scheduling algorithms on user-supplied input, shows the work step by step, and reports the performance metrics so that each pair can be compared on the same data set.

| Area | Algorithms | Metrics reported |
|---|---|---|
| CPU scheduling | SJF, SRTF | Gantt chart, completion, turnaround, waiting and response time (per process and average), CPU utilization, throughput |
| Disk scheduling | SCAN, C-LOOK | Seek sequence, head movement per step, total head movement, average seek distance, head path graph |

Scope limits: the CPU simulation ignores context-switch cost and I/O bursts, and the disk simulation treats every cylinder move as equal cost (no rotational delay). Inputs are whole numbers within the ranges listed in Part III.

### 1.4 What the reader can expect

Part II explains each algorithm (description, pseudocode, implementation, a worked example, advantages and disadvantages, and its effect on system performance) and then compares the two algorithms of each pair on the same data. Part III is the user manual. Part IV summarizes the findings and states the conclusions. The appendices contain the contribution matrix, the hand-solved practice problems, the test log and the tool declaration.

---

## II. Discussion of the Algorithms

Each algorithm section is written by its owner. The CPU worked examples use one data set and the disk worked examples use another, so each pair is compared on identical input.

**CPU data set used in Part II** (time units):

| Process | Arrival time (AT) | Burst time (BT) |
|---|---|---|
| P1 | 0 | 7 |
| P2 | 2 | 4 |
| P3 | 4 | 1 |
| P4 | 5 | 4 |

**Disk data set used in Part II:** 200 cylinders (0 to 199), head starts at cylinder 53 moving toward higher cylinders, request queue: 98, 183, 37, 122, 14, 124, 65, 67 (8 requests).

Formulas used throughout:

- Turnaround time: TAT = CT - AT
- Waiting time: WT = TAT - BT
- Response time: RT = (first time on the CPU) - AT
- CPU utilization = busy time / total time x 100
- Throughput = number of processes / total time
- Head movement for one step = |to - from|; total movement is the sum of all steps
- Average seek distance = total head movement / number of requests

### A. SJF, Shortest Job First (non-preemptive)

*Owner: Shinya Koike*

#### (a) Description and how it works

SJF picks, among the processes that have already arrived, the one with the shortest burst time and runs it to completion. Only when it finishes does the scheduler choose again. If no process has arrived, the CPU stays idle until the next arrival. SJF gives the smallest possible average waiting time among non-preemptive algorithms when all burst times are known [1], [4].

#### (b) Pseudocode

```
time <- 0; finished <- 0
while finished < n:
    best <- none
    for each process i not done with AT[i] <= time:
        if best is none or BT[i] < BT[best]:      // strict "<" keeps the earlier arrival on a tie
            best <- i
    if best is none:
        next <- smallest AT among processes not done
        record Idle from time to next; time <- next
    else:
        record best from time to time + BT[best]
        first[best] <- time
        time <- time + BT[best]
        CT[best] <- time; mark best done; finished <- finished + 1
```

#### (c) How the simulation was implemented

[TODO after coding: the data structures used (for example parallel arrays indexed by process), how arrival order and ties are handled, and how the Gantt chart is built.]

Intended tie-break rule: if two ready processes have the same burst time, the one that arrived earlier runs first; if they also arrived together, the lower process number runs first.

#### (d) Worked example (solved by hand)

Using the CPU data set above.

- t = 0: only P1 has arrived, so P1 runs 0 to 7.
- t = 7: P2 (BT 4), P3 (BT 1) and P4 (BT 4) are waiting. P3 is shortest, so P3 runs 7 to 8.
- t = 8: P2 and P4 both have BT 4. P2 arrived earlier, so P2 runs 8 to 12.
- t = 12: P4 runs 12 to 16.

Gantt chart:

```
| P1        | P3 | P2      | P4      |
0           7    8         12        16
```

| Process | AT | BT | First CPU | CT | TAT = CT - AT | WT = TAT - BT | RT = First - AT |
|---|---|---|---|---|---|---|---|
| P1 | 0 | 7 | 0 | 7 | 7 | 0 | 0 |
| P2 | 2 | 4 | 8 | 12 | 10 | 6 | 6 |
| P3 | 4 | 1 | 7 | 8 | 4 | 3 | 3 |
| P4 | 5 | 4 | 12 | 16 | 11 | 7 | 7 |

- Average TAT = (7 + 10 + 4 + 11) / 4 = 32 / 4 = **8.00**
- Average WT = (0 + 6 + 3 + 7) / 4 = 16 / 4 = **4.00**
- Average RT = (0 + 6 + 3 + 7) / 4 = 16 / 4 = **4.00**
- Utilization = 16 / 16 x 100 = **100%**, throughput = 4 / 16 = **0.25** processes per time unit

#### (e) Advantages and disadvantages

| Advantages | Disadvantages |
|---|---|
| Lowest average waiting time of any non-preemptive algorithm | Needs the burst time in advance, which a real OS can only estimate |
| Simple, and no context switches during a burst | Long processes can wait indefinitely (starvation) if short ones keep arriving |
| High throughput on short jobs | Poor response time for interactive work, because a running job cannot be interrupted |

#### (f) Effect on operating system performance

- **Utilization and throughput:** high, because the CPU only idles when nothing has arrived. Finishing short jobs first completes more processes sooner.
- **Turnaround and waiting time:** minimized on average for non-preemptive scheduling.
- **Response time:** can be poor. A newly arrived short job still waits for the running job to end (P2 above waits 6 units).
- **Fairness:** low. It favors short jobs over long ones.
- **Starvation:** possible for long jobs under a steady stream of short arrivals.

### B. SRTF, Shortest Remaining Time First (preemptive)

*Owner: Adrian Joseph Salim*

#### (a) Description and how it works

SRTF is the preemptive version of SJF. At every time unit the scheduler runs the arrived process with the shortest remaining time. If a new process arrives with a remaining time strictly shorter than that of the running process, the running process is preempted and goes back to the ready queue with its remaining time [1], [4]. OSTEP calls this policy Shortest Time-to-Completion First (STCF), also known as Preemptive Shortest Job First [4].

#### (b) Pseudocode

```
remaining[i] <- BT[i] for all i
time <- 0; finished <- 0
while finished < n:
    best <- none
    for each process i with remaining[i] > 0 and AT[i] <= time:
        if best is none or remaining[i] < remaining[best]:   // strict "<": ties keep the earlier arrival
            best <- i
    if best is none:
        record 1 unit of Idle
    else:
        if first[best] is unset: first[best] <- time
        record 1 unit of best
        remaining[best] <- remaining[best] - 1
        if remaining[best] = 0: CT[best] <- time + 1; finished <- finished + 1
    time <- time + 1
```

#### (c) How the simulation was implemented

[TODO after coding: the data structures used, the 1-unit-at-a-time loop, merging consecutive units into one Gantt block, and tie handling.]

Intended tie-break rule: on equal remaining time the earlier arrival wins, so a running process is not preempted by an equal one.

#### (d) Worked example (solved by hand)

Using the CPU data set above.

- t = 0 to 2: P1 runs (remaining 7 becomes 5).
- t = 2: P2 arrives with 4. 4 < 5, so P1 is preempted and P2 runs.
- t = 4: P2 has 2 left. P3 arrives with 1, which is the shortest, so P3 runs 4 to 5 and finishes.
- t = 5: P4 arrives with 4. Remaining times are P1 = 5, P2 = 2, P4 = 4, so P2 runs 5 to 7 and finishes.
- t = 7: P4 (4) is shorter than P1 (5), so P4 runs 7 to 11.
- t = 11: P1 runs the last 5 units, 11 to 16.

Gantt chart:

```
| P1  | P2  | P3 | P2  | P4      | P1        |
0     2     4    5     7         11          16
```

| Process | AT | BT | First CPU | CT | TAT | WT | RT |
|---|---|---|---|---|---|---|---|
| P1 | 0 | 7 | 0 | 16 | 16 | 9 | 0 |
| P2 | 2 | 4 | 2 | 7 | 5 | 1 | 0 |
| P3 | 4 | 1 | 4 | 5 | 1 | 0 | 0 |
| P4 | 5 | 4 | 7 | 11 | 6 | 2 | 2 |

- Average TAT = (16 + 5 + 1 + 6) / 4 = 28 / 4 = **7.00**
- Average WT = (9 + 1 + 0 + 2) / 4 = 12 / 4 = **3.00**
- Average RT = (0 + 0 + 0 + 2) / 4 = 2 / 4 = **0.50**
- Utilization = 16 / 16 x 100 = **100%**, throughput = 4 / 16 = **0.25** processes per time unit
- Preemptions: P1 at t = 2, P2 at t = 4 (3 context switches more than SJF would need)

#### (e) Advantages and disadvantages

| Advantages | Disadvantages |
|---|---|
| Lowest average waiting time of all the usual algorithms (provably optimal when burst times are known) | Needs remaining time in advance, so it must be estimated in a real OS |
| Very good response time for short arrivals | More context switches, which add overhead that this simulation does not charge |
| Short processes finish quickly | Long processes can starve more easily than under SJF |

#### (f) Effect on operating system performance

- **Utilization and throughput:** high; the same as SJF here because both finish at t = 16 with no idle time.
- **Turnaround and waiting time:** the best average of the two CPU algorithms (7.00 and 3.00 vs 8.00 and 4.00 in this example).
- **Response time:** much better (0.50 vs 4.00), because new short processes start almost at once.
- **Fairness:** low for long processes. P1 had the worst waiting time (9).
- **Starvation:** possible, and more likely than in SJF because a long process can be preempted repeatedly.

### C. Comparison of the CPU algorithms (same data set)

| Metric | SJF | SRTF | Better |
|---|---|---|---|
| Average turnaround time | 8.00 | 7.00 | SRTF |
| Average waiting time | 4.00 | 3.00 | SRTF |
| Average response time | 4.00 | 0.50 | SRTF |
| CPU utilization | 100% | 100% | Tie |
| Throughput | 0.25 | 0.25 | Tie |
| Preemptions (context switches added) | 0 | 2 | SJF |
| Worst single waiting time | 7 (P4) | 9 (P1) | SJF |

SRTF gives better averages here, and the gap is largest in response time. The cost is more context switching and harsher treatment of the longest process (P1). SJF is simpler and has no preemption overhead, so it is the better choice when context switches are expensive or when burst times are all similar. SRTF is better when short, interactive jobs arrive while long jobs are running. [TODO: confirm against the simulator output and add results from the test runs.]

### D. SCAN (Elevator)

*Owner: Carlito Luis Villamor*

#### (a) Description and how it works

SCAN moves the head in one direction and serves every request on the way, like an elevator. It travels all the way to the last cylinder of the disk (0 or N - 1), reverses, and serves the remaining requests on the way back [1], [5]. In the simulator, if there are no requests on the other side, the head does not turn around.

#### (b) Pseudocode

```
sort requests ascending
if direction = up:
    visit requests >= head in ascending order
    if any request < head:
        if head is not already at N - 1: move to N - 1
        visit requests < head in descending order
else:
    visit requests <= head in descending order
    if any request > head:
        if head is not already at 0: move to 0
        visit requests > head in ascending order
total movement <- sum of |each stop - previous stop|
```

#### (c) How the simulation was implemented

[TODO after coding: the data structures used, how the path is stored, how the end-of-disk stop is marked, and how duplicate requests and a request at the head position are handled.]

#### (d) Worked example (solved by hand)

Head at 53, moving up, disk 0 to 199. Sorted requests: 14, 37, 65, 67, 98, 122, 124, 183.

Seek path: 53 -> 65 -> 67 -> 98 -> 122 -> 124 -> 183 -> 199 -> 37 -> 14

| Step | From | To | Movement |
|---|---|---|---|
| 1 | 53 | 65 | 12 |
| 2 | 65 | 67 | 2 |
| 3 | 67 | 98 | 31 |
| 4 | 98 | 122 | 24 |
| 5 | 122 | 124 | 2 |
| 6 | 124 | 183 | 59 |
| 7 | 183 | 199 (end of disk) | 16 |
| 8 | 199 | 37 | 162 |
| 9 | 37 | 14 | 23 |

- Total head movement = 12 + 2 + 31 + 24 + 2 + 59 + 16 + 162 + 23 = **331 cylinders**
- Average seek distance = 331 / 8 = **41.38 cylinders**

#### (e) Advantages and disadvantages

| Advantages | Disadvantages |
|---|---|
| Much less head movement than FCFS under heavy load | Goes to the disk end even when no request is there, wasting movement (16 cylinders above) |
| No starvation: every request is served within two sweeps | Cylinders just behind the head wait for a full sweep and back |
| Simple and predictable | Waiting time is uneven: middle cylinders are visited more often than the edges |

#### (f) Effect on operating system performance

- **Total head movement and average seek:** low compared with FCFS, but higher than LOOK variants because of the trip to the disk end.
- **Fairness:** moderate. Requests near the edges can wait longer than those near the middle.
- **Starvation:** none, because the head always reaches every cylinder within one full back-and-forth.

### E. C-LOOK (Circular LOOK)

*Owner: Josh Albert Mar*

#### (a) Description and how it works

C-LOOK moves the head in one direction and serves every request on the way, but it only goes as far as the last request in that direction, not to the disk end. It then jumps to the farthest request on the other side and continues in the same direction [1], [6]. This gives requests a more uniform wait than SCAN, because the head always serves in a single direction. In this simulator the jump is counted as head movement, so the reported total is the full distance the head travelled.

#### (b) Pseudocode

```
sort requests ascending
if direction = up:
    visit requests >= head in ascending order
    jump to the smallest request < head (if any) and continue in ascending order
else:
    visit requests <= head in descending order
    jump to the largest request > head (if any) and continue in descending order
total movement <- sum of |each stop - previous stop|   // the jump is included
```

#### (c) How the simulation was implemented

[TODO after coding: the data structures used, how the jump is marked in the path, how the jump distance is added to the total, and how requests equal to the head position are treated.]

#### (d) Worked example (solved by hand)

Head at 53, moving up, disk 0 to 199. Sorted requests: 14, 37, 65, 67, 98, 122, 124, 183.

Seek path: 53 -> 65 -> 67 -> 98 -> 122 -> 124 -> 183 -> 14 (jump) -> 37

| Step | From | To | Movement | Note |
|---|---|---|---|---|
| 1 | 53 | 65 | 12 | |
| 2 | 65 | 67 | 2 | |
| 3 | 67 | 98 | 31 | |
| 4 | 98 | 122 | 24 | |
| 5 | 122 | 124 | 2 | |
| 6 | 124 | 183 | 59 | last request above the head |
| 7 | 183 | 14 | 169 | jump (counted) |
| 8 | 14 | 37 | 23 | |

- Total head movement = 12 + 2 + 31 + 24 + 2 + 59 + 169 + 23 = **322 cylinders**
- Average seek distance = 322 / 8 = **40.25 cylinders**

#### (e) Advantages and disadvantages

| Advantages | Disadvantages |
|---|---|
| Never travels to the disk end, so it avoids SCAN's wasted movement | The return jump is long and is counted as movement (169 cylinders above) |
| More uniform waiting time than SCAN (requests are always served in one direction) | Slightly more complex than SCAN |
| No starvation | Poor when requests are spread evenly and the jump is large relative to the sweep |

#### (f) Effect on operating system performance

- **Total head movement and average seek:** lower than SCAN on this data (322 vs 331), because it stops at the last request.
- **Fairness:** better than SCAN. Treating the disk as a circular list removes the edge bias.
- **Starvation:** none, because every request is served within one circular pass.

### F. Comparison of the disk algorithms (same data set)

| Metric | SCAN | C-LOOK | Better |
|---|---|---|---|
| Total head movement | 331 | 322 | C-LOOK |
| Average seek distance | 41.38 | 40.25 | C-LOOK |
| Longest single move | 162 (199 to 37) | 169 (183 to 14) | SCAN |
| Starvation | None | None | Tie |
| Waiting-time uniformity | Edge cylinders wait longer | More uniform | C-LOOK |

C-LOOK moves the head 9 cylinders less than SCAN on this data because it turns at 183 instead of travelling to 199. The difference grows when the last request is far from the disk end. SCAN is simpler and keeps the longest jump shorter in this example. [TODO: confirm against the simulator output and add results from the test runs, including a case where SCAN is the better choice.]

---

## III. Comprehensive User Manual

> The sections below describe the planned program. Update every item after the code is finished and add the screenshots.

### 3.1 System requirements

[TODO: operating system, browser or runtime and version, screen size, any libraries, disk space.]

### 3.2 Installation and running instructions

[TODO: numbered steps from getting the files to seeing the main menu.]

### 3.3 Screens

Each screen needs a screenshot, a figure caption and a short explanation.

| Screen | What to explain | Screenshot |
|---|---|---|
| Main menu | The four algorithm choices (grouped as CPU and disk) and the About page | [TODO Figure 1] |
| About page | Course, section, group and member table | [TODO Figure 2] |
| CPU input screen (SJF and SRTF) | Process table, Add Process, Load Sample Data, Reset, Calculate | [TODO Figure 3] |
| CPU output screen | Step-by-step explanation, Gantt chart, results table, averages, utilization and throughput | [TODO Figure 4] |
| Disk input screen (SCAN and C-LOOK) | Disk size, starting head position, direction, request table, buttons | [TODO Figure 5] |
| Disk output screen | Step-by-step explanation, seek sequence, movement table, total and average, head path graph | [TODO Figure 6] |

### 3.4 Complete sample run per algorithm

For each algorithm give the input, the screenshot of the result and the key numbers.

| Algorithm | Input used | Result | Screenshot |
|---|---|---|---|
| SJF | CPU data set of Part II | Avg TAT 8.00, WT 4.00, RT 4.00 (expected) | [TODO] |
| SRTF | CPU data set of Part II | Avg TAT 7.00, WT 3.00, RT 0.50 (expected) | [TODO] |
| SCAN | Disk data set of Part II | Total 331, average 41.38 (expected) | [TODO] |
| C-LOOK | Disk data set of Part II | Total 322, average 40.25 (expected) | [TODO] |

### 3.5 Validation messages

[TODO: replace with the exact messages from the final program.] Planned checks:

| Input | Rule | Message (provisional) |
|---|---|---|
| Any number field | Not empty | "<field> is empty." |
| Any number field | Numeric | "<field> must be a number." |
| Any number field | Whole number | "<field> must be a whole number." |
| Any number field | Not negative | "<field> cannot be negative." |
| Arrival time | Within the allowed range | "<field> must be from <min> to <max>." |
| Burst time | At least 1 and within the allowed range | "<field> must be from <min> to <max>." |
| Disk size | Within the allowed range | "<field> must be from <min> to <max>." |
| Head and requests | From 0 to disk size - 1 | "<field> must be from 0 to <size - 1>." |
| Process or request list | At least one row | "Add at least one process." / "Add at least one request." |

### 3.6 Troubleshooting

[TODO after testing. Likely entries: the page does not open (use a supported browser), results do not appear (fix the listed validation errors), numbers look unexpected (check the direction and the disk size), a long Gantt chart scrolls sideways.]

---

## IV. Summary and Conclusion

### 4.1 Summary

This document and project present a simulator for two CPU scheduling algorithms (SJF and SRTF) and two disk scheduling algorithms (SCAN and C-LOOK). Part II explained how each algorithm works, how it was simulated, a hand-solved example, its advantages and disadvantages, and its effect on system performance. Part III is the user manual. The appendices record the hand-solved practice problems and the test results.

### 4.2 Evidence-based conclusions

> Provisional. These come from the hand-solved examples and must be re-checked against the test log (Appendix C) and other workloads before submission.

- **SJF:** a better means of making the OS efficient when burst times are known, processes are mostly similar in length and context switches are costly. Its weakness is response time and possible starvation of long jobs. [TODO: confirm with test runs.]
- **SRTF:** a better means of making the OS efficient for mixed workloads with short, interactive jobs arriving during long ones. On the example data it cut average waiting time from 4.00 to 3.00 and average response time from 4.00 to 0.50. It is worse for the longest process (waiting 9 vs 0 for P1) and adds context switches. [TODO: confirm with test runs.]
- **SCAN:** a better means of making the OS efficient than FCFS for heavy disk load, with no starvation. It wastes movement travelling to the disk end. [TODO: confirm with test runs.]
- **C-LOOK:** a better means of making the OS efficient than SCAN when the last request is far from the disk end, because it stops at the last request and serves requests more uniformly. On the example data it used 322 cylinders against 331 for SCAN. It loses when the return jump is large compared with the saving. [TODO: confirm with test runs.]

### 4.3 Limitations

- The CPU simulation ignores context-switch cost, I/O bursts and priorities, and it assumes burst times are known.
- The disk simulation treats every cylinder move as equal cost and ignores rotational delay. Its totals depend on the convention that the jump and the trip to the disk end are counted.
- The program reports utilization, throughput, turnaround, waiting, response, total movement and average seek. Fairness and starvation are argued from the behavior of each algorithm, not measured.
- Only a small set of workloads was tested. [TODO: add what the test log did not cover.]

### 4.4 Lessons learned

[TODO: the group's own lessons, for example the difference between preemptive and non-preemptive behavior, the effect of counting conventions on totals, and what the hand-solving showed that the program could not.]

---

## References

(IEEE style. Add any web source actually used.)

[1] A. Silberschatz, P. B. Galvin, and G. Gagne, *Operating System Concepts*, 10th ed. Hoboken, NJ, USA: Wiley, 2018, ISBN 978-1-119-43925-7.

[2] A. S. Tanenbaum and H. Bos, *Modern Operating Systems*, 4th ed. Boston, MA, USA: Pearson, 2015.

[3] W. Stallings, *Operating Systems: Internals and Design Principles*, 9th ed. New York, NY, USA: Pearson, 2018.

[4] R. H. Arpaci-Dusseau and A. C. Arpaci-Dusseau, "Scheduling: Introduction," in *Operating Systems: Three Easy Pieces*, ch. 7. Arpaci-Dusseau Books. [Online]. Available: https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf (accessed Dec. 6, 2026).

[5] R. H. Arpaci-Dusseau and A. C. Arpaci-Dusseau, "Hard Disk Drives," in *Operating Systems: Three Easy Pieces*, ch. 37. Arpaci-Dusseau Books. [Online]. Available: https://pages.cs.wisc.edu/~remzi/OSTEP/file-disks.pdf (accessed Dec. 6, 2026).

[6] M. Rinard, "Operating Systems Lecture Notes: Disk Scheduling," MIT CSAIL. [Online]. Available: https://people.csail.mit.edu/rinard/teaching/osnotes/h16.html (accessed Dec. 6, 2026).

<!-- Verify before submitting: [1] to [3] are standard textbooks, only [1]'s ISBN was checked online.
     [4] to [6] were found by web search but their full text was not read. Open each link, confirm
     the SJF/STCF, disk scheduling (SCAN, C-SCAN) and C-LOOK statements are really there, and fix
     the chapter titles or section numbers if they differ. Add [2] and [3] page numbers if you cite them in the text. -->

(Add or remove sources so that every entry is cited in the text.)

---

## Appendix A. Contribution Matrix

| Member | Algorithm | Program (module) | Documentation (section) | Testing | Coordination role | Signature |
|---|---|---|---|---|---|---|
| Carlito Luis Villamor | SCAN | [TODO] | Part II.D | [TODO] | Leader | |
| Shinya Koike | SJF | [TODO] | Part II.A | [TODO] | Testing Lead | |
| Adrian Joseph Salim | SRTF | [TODO] | Part II.B | [TODO] | Documentation Lead | |
| Josh Albert Mar | C-LOOK | [TODO] | Part II.E | [TODO] | Video Lead | |

Shared work (Introduction, comparisons, user manual, conclusion): [TODO who wrote what].

---

## Appendix B. Hand-Solved Problems

Each member solves the facilitator's practice problems for their own algorithm by hand, with full steps, and confirms the result against the program.

[TODO: copy the facilitator's practice problems here.]

| Member | Algorithm | Problem | Hand solution (steps) | Program result | Match? |
|---|---|---|---|---|---|
| Carlito Luis Villamor | SCAN | [TODO] | [TODO] | [TODO] | [TODO] |
| Shinya Koike | SJF | [TODO] | [TODO] | [TODO] | [TODO] |
| Adrian Joseph Salim | SRTF | [TODO] | [TODO] | [TODO] | [TODO] |
| Josh Albert Mar | C-LOOK | [TODO] | [TODO] | [TODO] | [TODO] |

---

## Appendix C. Test Log

Expected output comes from the hand solution; actual output comes from the program.

| Test | Algorithm | Input | Expected output | Actual output | Pass/Fail |
|---|---|---|---|---|---|
| T1 | SJF | CPU data set of Part II | Avg TAT 8.00, WT 4.00, RT 4.00; Gantt P1, P3, P2, P4 | [TODO] | [TODO] |
| T2 | SRTF | CPU data set of Part II | Avg TAT 7.00, WT 3.00, RT 0.50; Gantt P1, P2, P3, P2, P4, P1 | [TODO] | [TODO] |
| T3 | SCAN | Disk data set of Part II | Total 331, average 41.38 | [TODO] | [TODO] |
| T4 | C-LOOK | Disk data set of Part II | Total 322, average 40.25 | [TODO] | [TODO] |
| T5 to T8 | All four | The facilitator's practice problems | [TODO] | [TODO] | [TODO] |
| Edge cases | All four | Idle CPU at the start, ties, head at the disk end, a request equal to the head, one request only, invalid input | [TODO] | [TODO] | [TODO] |

---

## Appendix D. Tool Declaration

| Tool or source | Type | Purpose |
|---|---|---|
| [TODO: programming language and runtime] | Library or platform | [TODO] |
| Silberschatz, Galvin and Gagne, *Operating System Concepts* | Print source | Algorithm descriptions and metric definitions |
| OSTEP chapters 7 and 37 (University of Wisconsin) and MIT CSAIL lecture notes | Online sources | SJF, STCF, SCAN and C-LOOK background (see References [4] to [6]) |
| Claude Code (Anthropic AI assistant) | AI tool | Drafting the document outline and the first draft of the code-independent sections, and computing the worked examples. All content was reviewed and verified by the group. [TODO: edit this row so it states exactly how the group really used AI.] |

(Write "None" in any row that does not apply.)
