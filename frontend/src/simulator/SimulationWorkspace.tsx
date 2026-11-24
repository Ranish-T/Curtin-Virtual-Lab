import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Code, 
  Search, 
  CheckCircle2, 
  Radio, 
  Layers, 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown, 
  ChevronUp 
} from 'lucide-react';
import { useLabLaunch } from '../app/LabLaunchContext';

export const SimulationWorkspace: React.FC = () => {
  const { activeExperiment, completedStepIds, markStepComplete } = useLabLaunch();

  // Simulation execution states
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [virtualTimeSeconds, setVirtualTimeSeconds] = useState<number>(1.4);
  const [baudRate, setBaudRate] = useState<number>(9600);
  const [wireColor, setWireColor] = useState<string>('#3B82F6'); // Blue default

  // Interactive sensor physics state
  const [obstacleDistanceCm, setObstacleDistanceCm] = useState<number>(42.5);

  // Panel layout toggles
  const [leftTab, setLeftTab] = useState<'steps' | 'palette'>('steps');
  const [isLeftCollapsed, setIsLeftCollapsed] = useState<boolean>(false);
  const [isRightCollapsed, setIsRightCollapsed] = useState<boolean>(false);
  const [isBottomCollapsed, setIsBottomCollapsed] = useState<boolean>(false);
  const [activeBottomTab, setActiveBottomTab] = useState<'serial' | 'protocol'>('serial');

  // Serial Monitor Log Buffer
  const [serialLogs, setSerialLogs] = useState<string[]>([
    `[00:00:00.100] ICTE5005 Virtual Lab Firmware Bootloader v2.4`,
    `[00:00:00.320] Loading Sketch: ${activeExperiment.title}`,
    `[00:00:00.650] ATmega328P Core @ 16.000 MHz Online (USART 9600 baud)`,
    `[00:00:01.000] Setup completed. Entering main loop().`,
  ]);

  // Code editor buffer
  const [codeBuffer, setCodeBuffer] = useState<string>(activeExperiment.starterCode);
  const [compilerStatus, setCompilerStatus] = useState<{ errors: number; warnings: number; flashBytes: number }>({
    errors: 0,
    warnings: 0,
    flashBytes: 2478,
  });

  // Calculate acoustic round-trip echo pulse duration: t = (2 * d) / v_sound (in microseconds)
  const echoDurationUs = Math.round(obstacleDistanceCm * 58.8);

  // Virtual time simulation ticker
  useEffect(() => {
    let interval: any;
    if (isRunning && !isPaused) {
      interval = setInterval(() => {
        setVirtualTimeSeconds((prev) => parseFloat((prev + 0.25).toFixed(2)));
      }, 250);
    }
    return () => clearInterval(interval);
  }, [isRunning, isPaused]);

  // Append telemetry log as obstacle distance changes
  useEffect(() => {
    if (isRunning && !isPaused) {
      const timeStr = `[00:00:${virtualTimeSeconds.toFixed(3)}]`;
      const isAlert = obstacleDistanceCm < 20.0;
      const logLine = `${timeStr} Target Distance: ${obstacleDistanceCm.toFixed(1)} cm | Echo: ${echoDurationUs} us ${
        isAlert ? '--> [ALERT: PROXIMITY VIOLATION]' : ''
      }`;
      setSerialLogs((prev) => [...prev.slice(-40), logLine]);
    }
  }, [obstacleDistanceCm, isRunning, isPaused]);

  const handleStartSim = () => {
    setIsRunning(true);
    setIsPaused(false);
  };

  const handlePauseSim = () => {
    setIsPaused(!isPaused);
  };

  const handleResetSim = () => {
    setIsRunning(false);
    setIsPaused(false);
    setVirtualTimeSeconds(0);
    setObstacleDistanceCm(42.5);
    setSerialLogs([
      `[00:00:00.000] Circuit Reset. Simulation stopped.`,
    ]);
  };

  const handleCompile = () => {
    setCompilerStatus({
      errors: 0,
      warnings: 0,
      flashBytes: 2478 + Math.floor(Math.random() * 80),
    });
    setSerialLogs((prev) => [
      ...prev,
      `[COMPILER] Compilation finished with 0 errors. Target: ATmega328P (Uno). Verified HEX ready.`,
    ]);
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-slate-100 overflow-hidden select-none">
      
      {/* 4-PANEL LAYOUT CONTAINER */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* PANEL 1: LEFT PANEL (Instructions & Component Palette) */}
        {!isLeftCollapsed && (
          <aside className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col flex-shrink-0 text-xs z-10 shadow-lg">
            
            {/* Panel Tabs */}
            <div className="flex border-b border-slate-800 font-semibold bg-slate-950/60">
              <button
                onClick={() => setLeftTab('steps')}
                className={`flex-1 py-2.5 text-center transition flex items-center justify-center gap-1.5 ${
                  leftTab === 'steps'
                    ? 'text-amber-400 border-b-2 border-amber-400 bg-slate-900'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Step Instructions</span>
              </button>

              <button
                onClick={() => setLeftTab('palette')}
                className={`flex-1 py-2.5 text-center transition flex items-center justify-center gap-1.5 ${
                  leftTab === 'palette'
                    ? 'text-amber-400 border-b-2 border-amber-400 bg-slate-900'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Components</span>
              </button>

              <button
                onClick={() => setIsLeftCollapsed(true)}
                className="p-2 text-slate-500 hover:text-white"
                title="Collapse Panel"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Tab 1: Step Instructions */}
            {leftTab === 'steps' ? (
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
                <div className="text-[11px] text-slate-400 flex items-center justify-between pb-1 border-b border-slate-800">
                  <span>Practical Progress</span>
                  <span className="font-mono text-amber-400">
                    {completedStepIds.length} / {activeExperiment.steps.length || 4} Done
                  </span>
                </div>

                {(activeExperiment.steps.length > 0 ? activeExperiment.steps : [
                  { id: 's1', number: 1, title: 'Power Rail Connections', description: 'Connect Arduino 5V to Breadboard (+) and GND to Breadboard (-).' },
                  { id: 's2', number: 2, title: 'Connect Sensor Signal Pins', description: 'Wire TRIG to Pin 12 and ECHO to Pin 11.' },
                  { id: 's3', number: 3, title: 'Compile & Execute', description: 'Compile the sketch and start simulation.' },
                  { id: 's4', number: 4, title: 'Verify Distance Readings', description: 'Adjust virtual obstacle and observe serial output.' },
                ]).map((step) => {
                  const isDone = completedStepIds.includes(step.id);
                  return (
                    <div
                      key={step.id}
                      className={`p-3 rounded-xl border transition ${
                        isDone
                          ? 'bg-slate-900/60 border-slate-700/60 opacity-90'
                          : 'bg-amber-500/10 border-amber-500/40 shadow-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold mb-1">
                        <span className="text-slate-200">
                          Step {step.number}: {step.title}
                        </span>
                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={() => markStepComplete(step.id)}
                          className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed mb-2">
                        {step.description}
                      </p>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => markStepComplete(step.id)}
                          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 text-[10px] font-semibold border border-slate-700"
                        >
                          Highlight Pins
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Tab 2: Component Palette */
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
                <div className="relative mb-2">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search components..."
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Available in Experiment:
                  </span>
                  {activeExperiment.requiredComponents.map((comp) => (
                    <div
                      key={comp.id}
                      className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700 flex items-center justify-between hover:border-amber-400/50 transition cursor-pointer group"
                    >
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded bg-slate-900 border border-slate-700 text-amber-400">
                          <Radio className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-200 group-hover:text-amber-300">
                            {comp.name}
                          </div>
                          <div className="text-[10px] text-slate-400">{comp.operatingVoltage}</div>
                        </div>
                      </div>
                      <button className="px-2 py-1 rounded bg-slate-700 text-slate-300 hover:bg-amber-500 hover:text-slate-950 text-[10px] font-bold">
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        )}

        {/* Collapsed Left Panel Opener */}
        {isLeftCollapsed && (
          <button
            onClick={() => setIsLeftCollapsed(false)}
            className="w-6 bg-slate-900 border-r border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title="Expand Instructions"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* PANEL 2: CENTER PANEL (Circuit Canvas & Visual Breadboard Viewport) */}
        <main className="flex-1 bg-[#121A28] relative overflow-hidden flex flex-col">
          
          {/* Canvas Top Toolbar */}
          <div className="h-11 bg-slate-900/90 border-b border-slate-800 px-3 flex items-center justify-between text-xs flex-shrink-0 z-10 backdrop-blur-sm">
            
            {/* Simulation Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleStartSim}
                disabled={isRunning && !isPaused}
                className={`px-3 py-1 rounded font-bold flex items-center gap-1.5 shadow transition ${
                  isRunning && !isPaused
                    ? 'bg-emerald-900/60 text-emerald-400 border border-emerald-700/60'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isRunning && !isPaused ? 'Running' : 'Start Sim'}</span>
              </button>

              <button
                onClick={handlePauseSim}
                className={`px-2.5 py-1 rounded font-medium border transition ${
                  isPaused
                    ? 'bg-amber-500 text-slate-950 font-bold border-amber-400'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
              >
                <Pause className="w-3.5 h-3.5 inline mr-1" />
                <span>{isPaused ? 'Resume' : 'Pause'}</span>
              </button>

              <button
                onClick={handleResetSim}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-rose-400 hover:text-rose-300 font-medium border border-slate-700 transition"
              >
                <RotateCcw className="w-3.5 h-3.5 inline mr-1" />
                <span>Reset</span>
              </button>

              <div className="h-4 w-px bg-slate-700 mx-1"></div>

              {/* Virtual Clock Timer */}
              <span className="font-mono text-slate-400 text-[11px] hidden sm:inline">
                Time: <strong className="text-amber-300">{virtualTimeSeconds.toFixed(2)}s</strong>
              </span>
            </div>

            {/* Wire Color Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-slate-400 hidden md:inline">Wire:</span>
              {[
                { name: 'Red', color: '#EF4444' },
                { name: 'Black', color: '#0F172A' },
                { name: 'Yellow', color: '#F59E0B' },
                { name: 'Blue', color: '#3B82F6' },
                { name: 'Green', color: '#10B981' },
              ].map((w) => (
                <button
                  key={w.name}
                  onClick={() => setWireColor(w.color)}
                  style={{ backgroundColor: w.color }}
                  className={`w-4 h-4 rounded-full border border-slate-700 transition-transform ${
                    wireColor === w.color ? 'scale-125 ring-2 ring-amber-400' : 'hover:scale-110'
                  }`}
                  title={`${w.name} Wire`}
                />
              ))}
            </div>

            {/* Viewport Zoom */}
            <div className="flex items-center gap-1 text-slate-400">
              <button className="p-1 hover:text-white font-bold">&minus;</button>
              <span className="text-[10px] font-mono px-1">100%</span>
              <button className="p-1 hover:text-white font-bold">&#43;</button>
            </div>
          </div>

          {/* Interactive Circuit Viewport */}
          <div className="flex-1 relative p-6 flex items-center justify-center overflow-auto bg-[radial-gradient(#2d3748_1px,transparent_1px)] [background-size:16px_16px]">
            
            {/* SVG Circuit Canvas */}
            <div className="relative flex flex-col md:flex-row items-center justify-center gap-10 select-none">
              
              {/* 1. ARDUINO UNO R3 BOARD (High Fidelity Vector Representation) */}
              <div className="w-64 h-80 rounded-2xl bg-[#00878F] border-2 border-[#006066] p-3 shadow-2xl relative flex flex-col justify-between text-white flex-shrink-0">
                {/* Board Header */}
                <div className="flex items-center justify-between pb-1 border-b border-white/20">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-xs tracking-wider">ARDUINO</span>
                    <span className="text-[10px] px-1 rounded bg-teal-900 text-teal-200 font-bold">UNO R3</span>
                  </div>
                  {/* ON LED */}
                  <div className="flex items-center gap-1 text-[8px] font-mono">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>ON</span>
                  </div>
                </div>

                {/* USB & DC Barrel Connectors */}
                <div className="flex justify-between items-start pt-1">
                  <div className="w-8 h-8 rounded bg-slate-300 border border-slate-400 shadow-inner flex items-center justify-center text-[7px] text-slate-600 font-bold">
                    USB
                  </div>
                  <div className="w-7 h-9 rounded bg-slate-900 border border-slate-700 shadow-md flex items-center justify-center text-[6px] text-slate-400">
                    PWR
                  </div>
                </div>

                {/* ATmega328P DIP Chip */}
                <div className="w-16 h-32 mx-auto bg-slate-950 border-2 border-slate-700 rounded-lg shadow-inner flex flex-col items-center justify-center text-[8px] font-mono text-slate-300 rotate-90">
                  <span className="tracking-widest font-bold">ATMEGA328P</span>
                  <span className="text-[7px] text-slate-500">16MHz 2026</span>
                </div>

                {/* Pin Headers Preview */}
                <div className="space-y-1 text-[8px] font-mono text-white/90">
                  <div className="flex justify-between px-1 bg-black/30 rounded py-0.5">
                    <span className="text-amber-300">5V / GND</span>
                    <span className="text-teal-200">POWER HEADERS</span>
                  </div>
                  <div className="flex justify-between px-1 bg-black/30 rounded py-0.5">
                    <span className="text-sky-300">D11(ECHO) &bull; D12(TRIG)</span>
                    <span className="text-teal-200">DIGITAL PWM</span>
                  </div>
                </div>

                {/* Status L / TX / RX LEDs */}
                <div className="flex justify-between items-center text-[8px] font-mono pt-1 border-t border-white/20">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                    <span>L (D13)</span>
                  </span>
                  <span className="flex items-center gap-1 text-slate-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <span>TX/RX</span>
                  </span>
                </div>
              </div>

              {/* 2. SOLDERLESS BREADBOARD + HC-SR04 SENSOR */}
              <div className="w-72 h-80 rounded-2xl bg-slate-100 border-2 border-slate-300 p-4 shadow-2xl flex flex-col justify-between text-slate-800 flex-shrink-0 relative">
                
                {/* Top Power Rails (+ / -) */}
                <div className="flex justify-between text-[9px] font-mono font-bold text-slate-500 pb-1 border-b border-slate-200">
                  <span className="text-rose-600">+ [5V Rail]</span>
                  <span className="text-blue-600">- [GND Rail]</span>
                </div>

                {/* Breadboard Row Grid Simulation */}
                <div className="flex-1 py-2 flex flex-col justify-center items-center">
                  
                  {/* Seated HC-SR04 Component */}
                  <div className="w-60 p-3 rounded-xl bg-blue-900 border-2 border-blue-600 text-white shadow-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-200">HC-SR04 ULTRASONIC</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-950 text-blue-300 font-mono">5V &bull; 4-Pin</span>
                    </div>

                    {/* Ultrasonic Transducers */}
                    <div className="flex justify-center gap-6 py-2">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-b from-slate-700 to-slate-900 border-2 border-slate-400 flex flex-col items-center justify-center shadow-inner">
                        <span className="text-[11px] font-bold text-amber-300">T</span>
                        <span className="text-[7px] text-slate-400">40kHz</span>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-gradient-to-b from-slate-700 to-slate-900 border-2 border-slate-400 flex flex-col items-center justify-center shadow-inner">
                        <span className="text-[11px] font-bold text-sky-300">R</span>
                        <span className="text-[7px] text-slate-400">Receiver</span>
                      </div>
                    </div>

                    {/* Interactive Obstacle Distance Slider */}
                    <div className="p-2 rounded bg-slate-950/80 border border-blue-800/80 space-y-1">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-300 font-medium">Virtual Obstacle:</span>
                        <span className="font-mono text-amber-300 font-bold text-xs">{obstacleDistanceCm.toFixed(1)} cm</span>
                      </div>
                      <input
                        type="range"
                        min="2"
                        max="200"
                        step="0.5"
                        value={obstacleDistanceCm}
                        onChange={(e) => setObstacleDistanceCm(parseFloat(e.target.value))}
                        className="w-full accent-amber-400 cursor-pointer h-1.5"
                      />
                      <div className="flex justify-between text-[8px] text-slate-400 font-mono">
                        <span>2 cm</span>
                        <span className="text-emerald-400">Echo: {echoDurationUs} &mu;s</span>
                        <span>200 cm</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Bottom Power Rails */}
                <div className="flex justify-between text-[9px] font-mono font-bold text-slate-500 pt-1 border-t border-slate-200">
                  <span className="text-rose-600">+ [5V Bus]</span>
                  <span className="text-blue-600">- [GND Bus]</span>
                </div>
              </div>

            </div>

          </div>

          {/* PANEL 4: BOTTOM PANEL (Serial Monitor & Protocol Visualizer) */}
          {!isBottomCollapsed ? (
            <div className="h-44 bg-slate-950 border-t border-slate-800 flex flex-col text-xs flex-shrink-0 z-10 shadow-2xl">
              
              {/* Bottom Header Bar */}
              <div className="h-7 bg-slate-900/90 px-3 flex items-center justify-between border-b border-slate-800 text-[11px] font-semibold text-slate-300 select-none">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setActiveBottomTab('serial')}
                    className={`font-mono transition ${
                      activeBottomTab === 'serial' ? 'text-amber-400 font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    SERIAL MONITOR
                  </button>
                  <span className="text-slate-600">&bull;</span>
                  <button
                    onClick={() => setActiveBottomTab('protocol')}
                    className={`font-mono transition ${
                      activeBottomTab === 'protocol' ? 'text-amber-400 font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    PROTOCOL ANALYZER (UART / I2C)
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  {/* Baud rate selector */}
                  <select
                    value={baudRate}
                    onChange={(e) => setBaudRate(Number(e.target.value))}
                    className="bg-slate-800 border border-slate-700 text-slate-300 rounded px-1.5 py-0.5 text-[10px] font-mono focus:outline-none"
                  >
                    <option value={9600}>9600 baud</option>
                    <option value={115200}>115200 baud</option>
                  </select>

                  <button
                    onClick={() => setSerialLogs([])}
                    className="text-slate-400 hover:text-white text-[10px]"
                  >
                    Clear
                  </button>

                  <span className="text-emerald-400 font-mono text-[10px] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>COM3 Virtual (Connected)</span>
                  </span>

                  <button
                    onClick={() => setIsBottomCollapsed(true)}
                    className="text-slate-500 hover:text-white p-0.5"
                    title="Collapse Terminal"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Bottom Body */}
              {activeBottomTab === 'serial' ? (
                <div className="flex-1 p-2.5 font-mono text-[11px] text-emerald-400 overflow-y-auto space-y-0.5 bg-black/60 selection:bg-emerald-900 selection:text-white">
                  {serialLogs.map((log, i) => (
                    <div key={i} className={log.includes('[ALERT') ? 'text-rose-400 font-bold' : ''}>
                      {log}
                    </div>
                  ))}
                </div>
              ) : (
                /* Protocol Analyzer Tab */
                <div className="flex-1 p-3 bg-black/60 text-xs font-mono text-slate-300 overflow-y-auto space-y-2">
                  <div className="flex items-center justify-between text-slate-500 text-[10px]">
                    <span>BUS: UART 8N1 (8 data bits, no parity, 1 stop bit)</span>
                    <span className="text-amber-400">Frame Frequency: 4.0 Hz</span>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 space-y-1 text-[11px]">
                    <div className="text-slate-400">Last Transmitted Packet:</div>
                    <div className="text-sky-300">
                      [START] &rarr; 0x54 ('T') 0x61 ('a') 0x72 ('r') 0x67 ('g') 0x65 ('e') 0x74 ('t') &rarr; [STOP]
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Bit timing: 104.16 &mu;s per bit @ 9600 baud. Verification: CRC OK.
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Collapsed Bottom Bar */
            <div className="h-6 bg-slate-900 border-t border-slate-800 px-3 flex items-center justify-between text-[10px] text-slate-400 flex-shrink-0">
              <span className="font-mono text-amber-400">SERIAL MONITOR (Hidden)</span>
              <button
                onClick={() => setIsBottomCollapsed(false)}
                className="text-slate-400 hover:text-white flex items-center gap-1 font-semibold"
              >
                <span>Expand Terminal</span>
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

        </main>

        {/* PANEL 3: RIGHT PANEL (Arduino C/C++ Code Editor) */}
        {!isRightCollapsed && (
          <aside className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col flex-shrink-0 text-xs z-10 shadow-xl">
            {/* Header */}
            <div className="h-10 bg-slate-950/80 border-b border-slate-800 px-3 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2">
                <Code className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-bold text-slate-200">sketch.ino</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCompile}
                  className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] transition shadow"
                >
                  Compile
                </button>
                <button
                  onClick={() => setCodeBuffer(activeExperiment.starterCode)}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] border border-slate-700"
                >
                  Reset
                </button>
                <button
                  onClick={() => setIsRightCollapsed(true)}
                  className="p-1 text-slate-500 hover:text-white"
                  title="Collapse Code Editor"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Code Editor Body */}
            <div className="flex-1 relative overflow-hidden bg-[#0D1117] flex flex-col">
              <textarea
                value={codeBuffer}
                onChange={(e) => setCodeBuffer(e.target.value)}
                spellCheck={false}
                className="w-full h-full p-3 font-mono text-[11px] text-slate-200 bg-transparent resize-none focus:outline-none leading-relaxed selection:bg-amber-500/20"
              />
            </div>

            {/* Compiler Diagnostics Footer */}
            <div className="p-2.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400 flex-shrink-0">
              <span className="text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>{compilerStatus.errors} errors, {compilerStatus.warnings} warnings</span>
              </span>
              <span>Flash: {compilerStatus.flashBytes} B (7%)</span>
            </div>
          </aside>
        )}

        {/* Collapsed Right Panel Opener */}
        {isRightCollapsed && (
          <button
            onClick={() => setIsRightCollapsed(false)}
            className="w-6 bg-slate-900 border-l border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title="Expand Code Editor"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

      </div>

    </div>
  );
};
