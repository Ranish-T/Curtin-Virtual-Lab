import React from 'react';
import { 
  Clock, 
  Award, 
  BookOpen, 
  CheckCircle2, 
  AlertTriangle, 
  Play, 
  Layers, 
  Terminal, 
  ArrowRight
} from 'lucide-react';
import { useLabLaunch } from '../../app/LabLaunchContext';
import { ComponentCard } from './ComponentCard';

export const ExperimentIntroView: React.FC = () => {
  const { activeExperiment, setViewMode, launchContext } = useLabLaunch();

  return (
    <div className="flex-1 overflow-y-auto bg-slate-900 text-slate-100 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* HERO BANNER */}
        <div className="rounded-2xl bg-gradient-to-r from-curtin-burgundy via-curtin-burgundy-dark to-curtin-dark p-6 sm:p-8 text-white border border-slate-700 shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(#D5A021_1px,transparent_1px)] [background-size:20px_20px] opacity-15 pointer-events-none"></div>

          <div className="relative z-10 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-curtin-gold text-slate-950 uppercase tracking-wider shadow-sm">
                Experiment {activeExperiment.number.toString().padStart(2, '0')}
              </span>
              <span className="px-2.5 py-0.5 rounded text-[11px] font-semibold bg-white/10 text-slate-200 border border-white/20">
                {activeExperiment.unitCode} &bull; Semester 1, 2026
              </span>
              {launchContext.isGraded && (
                <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40">
                  Graded Practical (20 pts)
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              {activeExperiment.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-200 max-w-3xl leading-relaxed">
              {activeExperiment.overview}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-1.5 font-medium">
                <Clock className="w-4 h-4 text-amber-400" />
                Estimated: {activeExperiment.estimatedMinutes} minutes
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <Award className="w-4 h-4 text-emerald-400" />
                Difficulty: {activeExperiment.difficulty}
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <Layers className="w-4 h-4 text-sky-400" />
                Hardware: {activeExperiment.requiredComponents.length} modules
              </span>
            </div>

            {/* Launch CTA */}
            <div className="pt-4 flex items-center gap-3">
              <button
                onClick={() => setViewMode('simulator')}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-curtin-gold to-curtin-gold-dark hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm flex items-center gap-2 shadow-lg hover:shadow-amber-500/20 transition group"
              >
                <Play className="w-4 h-4 fill-current group-hover:scale-110 transition-transform" />
                <span>Launch Interactive Simulation Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* SECTION 1: LEARNING OBJECTIVES */}
        <section className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>Learning Objectives</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
            {activeExperiment.learningObjectives.map((obj, idx) => (
              <div key={idx} className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-900/60 border border-slate-700/50">
                <span className="w-5 h-5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{obj}</span>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 2: THEORY & SCIENTIFIC PRINCIPLES */}
        <section className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <span>Theoretical Foundations & Working Principles</span>
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {activeExperiment.theoryContent.introduction}
          </p>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {activeExperiment.theoryContent.physicalPrinciples}
          </p>

          {/* Math Formula Card */}
          {activeExperiment.theoryContent.formula && (
            <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/30 text-center space-y-1 my-3">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block">
                Governing Equation:
              </span>
              <div className="font-mono text-base sm:text-lg text-amber-200 font-bold py-1">
                {activeExperiment.theoryContent.formula.expression}
              </div>
              <p className="text-[11px] text-slate-400">
                {activeExperiment.theoryContent.formula.description}
              </p>
            </div>
          )}

          {/* Industrial Applications */}
          <div>
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Industrial Automation Applications:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              {activeExperiment.theoryContent.industrialApplications.map((app, i) => (
                <div key={i} className="p-2.5 rounded-lg bg-slate-900/50 border border-slate-700/60 text-slate-300">
                  &bull; {app}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3: REQUIRED HARDWARE COMPONENTS */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Layers className="w-5 h-5 text-sky-400" />
              <span>Required Hardware Modules & Specifications</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              {activeExperiment.requiredComponents.length} components
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeExperiment.requiredComponents.map((comp) => (
              <ComponentCard key={comp.id} component={comp} />
            ))}
          </div>
        </section>

        {/* SECTION 4: STEP-BY-STEP PRACTICAL WIRING GUIDE */}
        <section className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Terminal className="w-5 h-5 text-curtin-gold" />
            <span>Step-by-Step Practical Procedure</span>
          </h2>

          <div className="space-y-3">
            {activeExperiment.steps.map((step) => (
              <div key={step.id} className="p-4 rounded-xl bg-slate-900/70 border border-slate-700/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-300">
                    Step {step.number}: {step.title}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Procedure {step.number} of {activeExperiment.steps.length}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{step.description}</p>

                {/* Pin Connections Table */}
                {step.pinConnections && step.pinConnections.length > 0 && (
                  <div className="pt-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Wire Connections:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
                      {step.pinConnections.map((conn, idx) => (
                        <div key={idx} className="p-1.5 rounded bg-slate-950 border border-slate-800 flex items-center justify-between">
                          <span className="text-slate-300">{conn.from} &rarr; {conn.to}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-amber-400 border border-slate-700">
                            {conn.wireColor}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Warning note */}
                {step.warningNote && (
                  <div className="p-2.5 rounded-lg bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-400 mt-0.5" />
                    <span><strong>Precaution:</strong> {step.warningNote}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* BOTTOM ACTION BAR */}
        <div className="p-5 rounded-2xl bg-slate-800 border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-sm text-slate-100">Ready to begin the simulation?</h3>
            <p className="text-xs text-slate-400">All required components and starter code will load automatically into your workspace.</p>
          </div>
          <button
            onClick={() => setViewMode('simulator')}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Open Circuit Simulator &rarr;</span>
          </button>
        </div>

      </div>
    </div>
  );
};
