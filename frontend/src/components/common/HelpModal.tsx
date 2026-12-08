import React from 'react';
import { X, HelpCircle, CheckCircle2, Sparkles, Presentation } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-200">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-sm text-white">ICTE5005 Virtual Laboratory Guide</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs overflow-y-auto max-h-[75vh]">
          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-100 flex items-center gap-1.5">
              <Presentation className="w-4 h-4 text-amber-400" />
              <span>1. Experiment Overview &amp; Learning Materials</span>
            </h4>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Review the experiment overview and download or preview the lecturer&apos;s uploaded PowerPoint slides for circuit diagrams and step-by-step instructions.
            </p>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-100 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>2. Lecturer Reference Simulation</span>
            </h4>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Open Tab 1 (Reference Simulation) to run and interact with the lecturer&apos;s verified external simulation directly inside the Virtual Lab workspace.
            </p>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-bold text-slate-100 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-sky-400" />
              <span>3. My Practice Simulation</span>
            </h4>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Open Tab 2 (My Practice Simulation), click to duplicate the reference project in the simulation provider, and paste your personal project URL to practise and save your own work independently.
            </p>
          </div>
        </div>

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
