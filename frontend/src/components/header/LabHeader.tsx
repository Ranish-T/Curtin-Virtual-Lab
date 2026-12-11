import React, { useState } from 'react';
import curtinSingaporeLogo from '../../../Pics/curtin-singapore-logo.svg';
import {
  BookOpen,
  Play,
  HelpCircle,
  ChevronDown,
  Shield,
  LogIn,
  LogOut,
  Settings,
} from 'lucide-react';
import { useLabLaunch } from '../../app/LabLaunchContext';

interface LabHeaderProps {
  onOpenHelp: () => void;
  onOpenLogin: () => void;
}

export const LabHeader: React.FC<LabHeaderProps> = ({ onOpenHelp, onOpenLogin }) => {
  const {
    experiments,
    activeExperiment,
    setActiveExperimentId,
    currentUser,
    logout,
    viewMode,
    setViewMode,
    launchContext,
  } = useLabLaunch();

  const [isExpDropdownOpen, setIsExpDropdownOpen] = useState(false);

  const isStaff = currentUser?.role === 'staff';
  const isStaffView = viewMode === 'staff_dashboard' || viewMode === 'staff_form';

  return (
    <header className="h-14 bg-curtin-dark text-slate-100 border-b border-slate-800 px-4 flex items-center justify-between gap-3 select-none z-30 shadow-md flex-shrink-0">
      {/* LEFT: Curtin Brand + Subject Code + Published Experiment Selector */}
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={curtinSingaporeLogo}
          alt="Curtin Singapore"
          className="h-9 w-auto max-w-[190px] flex-shrink-0 object-contain"
        />

        {/* Subject Details */}
        <div
          className="hidden md:flex h-9 max-w-[190px] xl:max-w-[250px] flex-col justify-center px-3 py-1 rounded-md bg-slate-800/80 border border-slate-700 shadow-inner flex-shrink-0"
          title={`${launchContext.courseContext.label} - ${launchContext.courseContext.title}`}
        >
          <span className="text-[10px] leading-tight font-bold font-mono tracking-wider text-amber-400">
            {launchContext.courseContext.label}
          </span>
          <span className="text-[11px] leading-tight font-semibold text-slate-200 truncate">
            {launchContext.courseContext.title}
          </span>
        </div>

        {/* Published Experiments Dropdown */}
        {experiments.length > 0 && activeExperiment && (
          <div className="relative min-w-0">
            <button
              onClick={() => setIsExpDropdownOpen(!isExpDropdownOpen)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-xs font-semibold text-slate-200 transition whitespace-nowrap"
            >
              <span className="text-amber-400 font-mono">Exp:</span>
              <span className="max-w-[140px] sm:max-w-[220px] truncate">{activeExperiment.title}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            </button>

            {isExpDropdownOpen && (
              <div className="absolute left-0 mt-1 w-80 bg-slate-800 border border-slate-700 rounded-lg shadow-xl overflow-hidden py-1 z-50 text-xs">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-700">
                  Published Practical Experiments ({experiments.length})
                </div>
                {experiments.map((exp, index) => (
                  <button
                    key={exp.id}
                    onClick={() => {
                      setActiveExperimentId(exp.id);
                      setIsExpDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 flex items-start gap-2 hover:bg-slate-700 transition ${
                      exp.id === activeExperiment.id
                        ? 'bg-amber-500/10 text-amber-300 font-bold'
                        : 'text-slate-300'
                    }`}
                  >
                    <span className="font-mono text-amber-400 mt-0.5">
                      {(index + 1).toString().padStart(2, '0')}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="truncate">{exp.title}</div>
                      <div className="text-[10px] text-slate-400 font-normal uppercase font-mono">
                        {exp.referenceProject.providerId}
                        {exp.learningMaterial ? ' · PDF Attached' : ''}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* RIGHT: Navigation Switcher, Auth Controls & Help */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Student Views */}
        <div className="flex items-center bg-slate-800/90 border border-slate-700 rounded-lg p-0.5 text-xs shadow-inner whitespace-nowrap">
          <button
            onClick={() => setViewMode('intro')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded font-semibold transition ${
              viewMode === 'intro'
                ? 'bg-curtin-burgundy text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Experiment & Materials</span>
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
            <span>Simulation</span>
          </button>

          {isStaff && (
            <button
              onClick={() => setViewMode('staff_dashboard')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded font-semibold transition ${
                isStaffView
                  ? 'bg-purple-600 text-white shadow'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Staff Portal</span>
            </button>
          )}
        </div>

        {/* User Auth Button */}
        {currentUser ? (
          <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-[11px]">
            <Shield
              className={`w-3.5 h-3.5 ${
                currentUser.role === 'staff' ? 'text-purple-400' : 'text-sky-400'
              }`}
            />
            <span className="font-semibold text-slate-200 hidden sm:inline">
              {currentUser.role === 'staff' ? 'Staff' : 'Student'}
            </span>
            <button
              onClick={() => void logout()}
              className="ml-1 text-slate-400 hover:text-rose-300 transition"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenLogin}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition"
          >
            <LogIn className="w-3.5 h-3.5 text-amber-400" />
            <span>Sign In</span>
          </button>
        )}

        {/* Help Modal Trigger */}
        <button
          onClick={onOpenHelp}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition border border-slate-700"
          title="Virtual Lab Help"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
