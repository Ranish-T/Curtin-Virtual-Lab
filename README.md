
# Curtin Interactive Virtual Laboratory
## ICTE5005 – Industrial Automation and Robotics

An interactive, browser-based virtual laboratory environment designed for Curtin University students learning electronics, embedded firmware (Arduino C/C++), sensor interfacing, actuators, and industrial automation protocols.

---

## 1. System Overview

* **Institutional Context:** Curtin Singapore / Curtin University
* **Course:** ICTE5005 – Industrial Automation and Robotics
* **Architecture:** Decoupled Presentation Layer (React + Vite) + Dedicated Simulation Worker (AVR8js ATmega328P Emulation) + Equipotential Netlist Graph Solver + Node.js API.

---

## 2. Monorepo Structure

```
virtual-lab/
├── reference/            # Visual reference assets and screenshots
├── frontend/             # React 18 + TypeScript + Vite + Tailwind CSS presentation app
├── backend/              # Node.js API & Arduino-CLI build daemon
├── simulation-engine/    # Core AVR8js runner, Web Worker, and sensor/actuator models
├── database/             # SQLite schema and seed fixtures
├── firmware/             # Genuine Arduino C/C++ reference sketches (Exp 01 - 05)
├── docs/                 # Architectural specifications, verification logs, and guides
└── scripts/              # Build, test, and utility automation scripts
```

---

## 3. Quickstart & Development

### Prerequisites
* **Node.js:** v20.x or higher (`v20.18.0` LTS verified)
* **npm:** v10.x or higher (`10.8.2` verified)
* **PDF viewing:** PDF.js renders stored PDFs inline in the student experiment page; no external viewer or document conversion service is required.

### Running the Frontend
```bash
cd frontend
npm install
npm run dev
```

### Running the Backend API
```bash
cd backend
npm install
npm run dev
```

### Running Typechecks
```bash
npm run typecheck --workspace=frontend
```

---

## 4. Curriculum Experiments

1. **Experiment 01:** Digital I/O, PWM and Actuator Interfacing (LED, Resistor, Push Button)
2. **Experiment 02:** Ultrasonic Distance Sensing & Time-of-Flight Physics (HC-SR04)
3. **Experiment 03:** Closed-Loop Servo Motor Position Control (SG90)
4. **Experiment 04:** Inertial Measurement & Hardware I2C C ommunication (GY-521 MPU6050)
5. **Experiment 05:** Integrated Industrial Automation Cell