# Operating Systems — CPU Scheduling & Deadlocks (Sample)

## Section 1 — CPU Scheduling Algorithms
- **FCFS (First-Come, First-Served)**: Non-preemptive; suffers from the convoy effect when a long CPU burst blocks short processes.
- **SJF (Shortest Job First)**: Minimizes average waiting time for a given set of processes, but requires knowing burst lengths in advance and can starve long jobs.
- **Round Robin (RR)**: Preemptive with a fixed time quantum `q`. Small `q` improves responsiveness but increases context-switch overhead; very large `q` degenerates into FCFS.

## Section 2 — Deadlock Conditions (Coffman)
All four must hold simultaneously for a deadlock to occur:
1. Mutual exclusion
2. Hold and wait
3. No preemption
4. Circular wait

## Section 3 — Virtual Memory & Thrashing
- **Thrashing** occurs when a process spends more time paging (swapping pages in and out of disk) than executing instructions because its working set does not fit in allocated frames.
