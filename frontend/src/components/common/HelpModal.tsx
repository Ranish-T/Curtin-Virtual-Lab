import React from 'react';
import { X, Keyboard, HelpCircle, CheckCircle2, AlertTriangle } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-200">
        
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-sm text-white">Virtual Laboratory Quick Reference</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 text-xs overflow-y-auto max-h-[75vh]">
          
          {/* Section 1: How Circuit Wiring Works */}
          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-100 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Wiring & Netlist Rules</span>
            </h4>
            <ul className="space-y-1 text-slate-300 pl-5 list-disc text-[11px] leading-relaxed">
              <li>Click any terminal pin (e.g. Arduino Pin 12, HC-SR04 TRIG) and drag to the target pin or breadboard row.</li>
              <li>Breadboard rows (a-e and f-j) form equipotential spring clips. Connecting to any hole in a row connects to the whole 5-pin block.</li>
              <li>Power rails (+ and -) are continuous along the breadboard sides. Always connect Arduino 5V to (+) and GND to (-).</li>
              <li>Select wire colors from the top toolbar: Red (5V), Black (GND), Yellow (Trig), Blue (Echo).</li>
            </ul>
          </div>

          {/* Section 2: Sensor Interaction */}
          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-100 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Interactive Sensor Physics</span>
            </h4>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              In Experiment 02, drag the obstacle distance slider (2 cm to 200 cm). The ATmega328P simulation worker calculates acoustic time-of-flight in real time. Arduino <code className="text-amber-300 font-mono">pulseIn(ECHO, HIGH)</code> measures the authentic microsecond pulse length.
            </p>
          </div>

          {/* Section 3: Keyboard Shortcuts */}
          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-100 flex items-center gap-1.5">
              <Keyboard className="w-4 h-4 text-sky-400" />
              <span>Keyboard Shortcuts</span>
            </h4>
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="p-2 rounded bg-slate-950 border border-slate-800 flex justify-between">
                <span className="text-slate-400">Run / Pause</span>
                <span className="text-amber-400 font-bold">Spacebar</span>
              </div>
              <div className="p-2 rounded bg-slate-950 border border-slate-800 flex justify-between">
                <span className="text-slate-400">Compile</span>
                <span className="text-amber-400 font-bold">Ctrl + B</span>
              </div>
              <div className="p-2 rounded bg-slate-950 border border-slate-800 flex justify-between">
                <span className="text-slate-400">Delete Wire</span>
                <span className="text-amber-400 font-bold">Delete</span>
              </div>
              <div className="p-2 rounded bg-slate-950 border border-slate-800 flex justify-between">
                <span className="text-slate-400">Reset Sim</span>
                <span className="text-amber-400 font-bold">Ctrl + R</span>
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition"
          >
            Close Guide
          </button>
        </div>

      </div>
    </div>
  );
};
