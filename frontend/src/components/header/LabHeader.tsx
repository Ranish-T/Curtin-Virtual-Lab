import React, { useState } from 'react';
import { 
  BookOpen, 
  Play, 
  FileCheck2, 
  HelpCircle, 
  Check, 
  RefreshCw, 
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { useLabLaunch } from '../../app/LabLaunchContext';
import { EXPERIMENTS_CATALOG } from '../../experiment/catalog';

interface LabHeaderProps {
  onOpenHelp: () => void;
}

export const LabHeader: React.FC<LabHeaderProps> = ({ onOpenHelp }) => {
  const { 
    activeExperiment, 
    setActiveExperimentId, 
    launchContext, 
    viewMode, 
    setViewMode, 
    isAutosaved,
    switchLaunchPreset
  } = useLabLaunch();

  const [isExpDropdownOpen, setIsExpDropdownOpen] = useState(false);
  const [isPresetDropdownOpen, setIsPresetDropdownOpen] = useState(false);

  return (
    <header className="h-14 bg-curtin-dark text-slate-100 border-b border-slate-800 px-4 flex items-center justify-between select-none z-30 shadow-md">
      
      {/* LEFT: Curtin Brand + Course Badge + Experiment Selector */}
      <div className="flex items-center gap-3">
        {/* Curtin University Logo Mark */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-curtin-gold to-curtin-gold-dark flex items-center justify-center font-black text-slate-950 text-xs shadow-sm border border-amber-300/40">
            CU
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold tracking-wider text-amber-400 uppercase">Curtin Virtual Lab</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-mono border border-amber-500/30">
                {activeExperiment.unitCode}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 font-medium hidden sm:block">
              Industrial Automation and Robotics
            </div>
          </div>
        </div>

        <div className="h-5 w-px bg-slate-700 hidden md:block mx-1"></div>

        {/* Experiment Selector Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setIsExpDropdownOpen(!isExpDropdownOpen)}
            className="flex items-center gap-2 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-xs font-semibold text-slate-200 transition"
          >
            <span className="text-amber-400 font-mono">Exp {activeExperiment.number.toString().padStart(2, '0')}:</span>
            <span className="max-w-[140px] sm:max-w-[200px] truncate">{activeExperiment.title}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {isExpDropdownOpen && (
            <div className="absolute left-0 mt-1 w-72 bg-slate-800 border border-slate-700 rounded-lg shadow-xl overflow-hidden py-1 z-50 text-xs">
              <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-700">
                Select Practical Experiment
              </div>
              {EXPERIMENTS_CATALOG.map((exp) => (
                <button
                  key={exp.id}
                  onClick={() => {
                    setActiveExperimentId(exp.id);
                    setIsExpDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 flex items-start gap-2 hover:bg-slate-700 transition ${
                    exp.id === activeExperiment.id ? 'bg-amber-500/10 text-amber-300 font-bold' : 'text-slate-300'
                  }`}
                >
                  <span className="font-mono text-amber-400 mt-0.5">0{exp.number}</span>
                  <div className="flex-1">
                    <div>{exp.title}</div>
                    <div className="text-[10px] text-slate-400 font-normal">{exp.difficulty} &bull; {exp.estimatedMinutes} mins</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CENTER: Canvas Return Notification Badge */}
      <div className="hidden lg:flex items-center gap-2">
        {launchContext.mode === 'canvas_lti' ? (
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-700/60 text-xs text-emerald-300 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-medium">Launched from Canvas &bull; You can return to your Canvas tab</span>
            <ExternalLink className="w-3 h-3 text-emerald-400" />
          </div>
        ) : (
          <div className="relative">
            <button
              onClick={() => setIsPresetDropdownOpen(!isPresetDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/60 border border-amber-600/60 text-xs text-amber-300 hover:bg-amber-900/60 transition shadow-sm"
            >
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              <span className="font-medium">Standalone Demo Mode</span>
              <span className="text-[10px] px-1 rounded bg-amber-500/20 border border-amber-500/40 font-mono">
                {launchContext.isGraded ? 'Graded Assignment' : 'Ungraded Practice'}
              </span>
              <ChevronDown className="w-3 h-3 text-amber-400" />
            </button>

            {isPresetDropdownOpen && (
              <div className="absolute left-0 mt-1 w-64 bg-slate-800 border border-slate-700 rounded-lg shadow-xl py-1 z-50 text-xs">
                <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-700">
                  Switch Demo Launch Fixture
                </div>
                <button
                  onClick={() => {
                    switchLaunchPreset('demo_ungraded');
                    setIsPresetDropdownOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-700 text-slate-300 flex flex-col"
                >
                  <span className="font-bold text-slate-100">1. Ungraded Practical Exercise</span>
                  <span className="text-[10px] text-slate-400">Saves code and results internally. No Canvas gradebook.</span>
                </button>
                <button
                  onClick={() => {
                    switchLaunchPreset('demo_graded');
                    setIsPresetDropdownOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-700 text-slate-300 flex flex-col"
                >
                  <span className="font-bold text-slate-100">2. Graded Practical Assignment</span>
                  <span className="text-[10px] text-slate-400">Simulates assignment with rubric evaluation (20 pts).</span>
                </button>
                <button
                  onClick={() => {
                    switchLaunchPreset('canvas_lti_simulated');
                    setIsPresetDropdownOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-700 text-emerald-300 flex flex-col border-t border-slate-700"
                >
                  <span className="font-bold">3. Canvas LTI Launch Simulation</span>
                  <span className="text-[10px] text-slate-400">Simulates verified LTI 1.3 launch token payload.</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* RIGHT: View Switcher & Status Controls */}
      <div className="flex items-center gap-2.5">
        
        {/* Navigation View Switcher */}
        <div className="flex items-center bg-slate-800/90 border border-slate-700 rounded-lg p-0.5 text-xs shadow-inner">
          <button
            onClick={() => setViewMode('intro')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded font-semibold transition ${
              viewMode === 'intro'
                ? 'bg-curtin-burgundy text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Theory & Guide</span>
          </button>

          <button
            onClick={() => setViewMode('simulator')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded font-semibold transition ${
              viewMode === 'simulator'
                ? 'bg-amber-500 text-slate-950 font-bold shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Simulator</span>
          </button>

          <button
            onClick={() => setViewMode('results')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded font-semibold transition ${
              viewMode === 'results'
                ? 'bg-curtin-burgundy text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Results</span>
          </button>

          <button
            onClick={() => setViewMode('staff_editor')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded font-semibold transition ${
              viewMode === 'staff_editor'
                ? 'bg-purple-600 text-white shadow'
                : 'text-slate-400 hover:text-purple-300'
            }`}
            title="Lecturer Experiment Management"
          >
            <span className="text-[10px] uppercase font-bold tracking-wider">Staff</span>
          </button>
        </div>

        {/* Autosave Indicator */}
        <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-400 font-mono">
          {isAutosaved ? (
            <span className="flex items-center gap-1 text-emerald-400">
              <Check className="w-3 h-3" />
              <span>Saved</span>
            </span>
          ) : (
            <span className="flex items-center gap-1 text-amber-400">
              <RefreshCw className="w-3 h-3 animate-spin" />
              <span>Saving...</span>
            </span>
          )}
        </div>

        {/* Help Modal Trigger */}
        <button
          onClick={onOpenHelp}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition border border-slate-700"
          title="Lab Help & Quick Reference"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

      </div>

    </header>
  );
};
