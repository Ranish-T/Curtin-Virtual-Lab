# System Architecture & Technical Specifications

## 1. Overview
The Curtin Interactive Virtual Laboratory is designed to deliver a high-performance, responsive simulation experience while strictly preserving the visual structure of the university's learning management dashboard.

## 2. Key Subsystems

### A. Presentation Layer (Frontend)
* **Framework:** React 18 with TypeScript.
* **Layout Structure:** Strict 3-column Canvas-inspired layout:
  * Left vertical sidebar (Account, Dashboard, Courses, Calendar, Inbox, History, Virtual Lab, Help).
  * Main central workspace for dashboard course cards and interactive circuit canvas.
  * Right-side To-Do panel displaying practical lab milestones, deadlines, and feedback.
* **Styling:** Tailwind CSS with custom Curtin design tokens (`#D5A021` Curtin Gold, `#7C1034` Curtin Burgundy, `#1E293B` Charcoal).

### B. Simulation Engine
* **Execution Boundary:** Web Worker isolation.
* **Microcontroller Core:** `avr8js` cycle-accurate ATmega328P emulation running at 16 MHz virtual clock.
* **Time Slicing:** Microsecond batch execution (e.g., 16,000 to 32,000 cycles per tick) to ensure 60 FPS UI rendering without dropped frames.
* **Netlist Resolution:** Disjoint-set / Union-Find algorithm modeling breadboard spring clips, rail continuity, and jumper wires into equipotential electrical nets.

### C. Compilation Pipeline
* **Dual-Track System:**
  1. Instant precompiled HEX binaries for curriculum experiment starter and solution sketches.
  2. Backend `arduino-cli` build service for custom student modifications with strict execution sandboxing and timeouts.
