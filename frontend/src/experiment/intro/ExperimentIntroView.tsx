import React, { lazy, Suspense } from 'react';
import {
  Play,
  ArrowRight,
  FileText,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Presentation,
} from 'lucide-react';
import { useLabLaunch } from '../../app/LabLaunchContext';

const PdfDocumentViewer = lazy(() =>
  import('./PdfDocumentViewer').then((module) => ({ default: module.PdfDocumentViewer }))
);

export const ExperimentIntroView: React.FC = () => {
  const {
    activeExperiment,
    isLoadingExperiments,
    experimentsError,
    setViewMode,
    setWorkspaceTab,
    activeStudentProject,
  } = useLabLaunch();
  if (isLoadingExperiments) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-900 text-slate-300 text-sm gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
        <span>Loading ICTE5005 virtual experiments...</span>
      </div>
    );
  }

  if (experimentsError) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-900 p-6">
        <div className="max-w-md bg-slate-800 border border-rose-800 rounded-2xl p-6 text-center space-y-2">
          <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
          <h2 className="text-base font-bold text-white">Unable to Load Experiments</h2>
          <p className="text-xs text-slate-300">{experimentsError}</p>
        </div>
      </div>
    );
  }

  if (!activeExperiment) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-900 p-6">
        <div className="max-w-md bg-slate-800 border border-slate-700 rounded-2xl p-6 text-center space-y-2">
          <FileText className="w-8 h-8 text-slate-400 mx-auto" />
          <h2 className="text-base font-bold text-white">No Published Experiments Yet</h2>
          <p className="text-xs text-slate-400">
            Teaching staff have not published any experiments for ICTE5005 yet.
          </p>
        </div>
      </div>
    );
  }

  const material = activeExperiment.learningMaterial;

  return (
    <div className="flex-1 overflow-y-auto bg-slate-900 text-slate-100 p-4 sm:p-6 lg:p-7">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* DRAFT PREVIEW BANNER (visible only when staff previews a draft) */}
        {activeExperiment.status === 'draft' && (
          <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-700/70 text-amber-200 text-xs flex items-center justify-between">
            <span>
              <strong>Staff Preview Mode:</strong> This experiment is currently a Draft and is hidden from students.
            </span>
          </div>
        )}

        {/* 1. EXPERIMENT TITLE & OVERVIEW BANNER */}
        <div className="rounded-2xl bg-gradient-to-r from-curtin-burgundy via-curtin-burgundy-dark to-curtin-dark p-6 sm:p-8 text-white border border-slate-700 shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(#D5A021_1px,transparent_1px)] [background-size:20px_20px] opacity-15 pointer-events-none"></div>

          <div className="relative z-10 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-curtin-gold text-slate-950 uppercase tracking-wider shadow-sm">
                {activeExperiment.courseCode}
              </span>
              <span className="px-2.5 py-0.5 rounded text-[11px] font-semibold bg-white/10 text-slate-200 border border-white/20 uppercase font-mono">
                Provider: {activeExperiment.referenceProject.providerId}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              {activeExperiment.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-200 max-w-3xl leading-relaxed whitespace-pre-line">
              {activeExperiment.overview}
            </p>

            {/* Primary Simulation Actions */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  setWorkspaceTab('reference');
                  setViewMode('simulator');
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-curtin-gold to-curtin-gold-dark hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm flex items-center gap-2 shadow-lg transition group"
              >
                <Play className="w-4 h-4 fill-current group-hover:scale-110 transition-transform" />
                <span>Open Lecturer Reference Simulation</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  setWorkspaceTab('practice');
                  setViewMode('simulator');
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-100 font-semibold text-sm border border-slate-600 flex items-center gap-2 transition"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>
                  {activeStudentProject ? 'Continue My Practice Simulation' : 'Start My Practice Simulation'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* 2. LEARNING MATERIALS / UPLOADED PDF */}
        <section className="space-y-3">
          <div className="flex items-center gap-2.5 pb-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <Presentation className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-100">
                  Practical Learning Materials & Lab Guide
                </h2>
                <p className="text-xs text-slate-400">
                  Lecturer presentation slides, circuit diagrams, and practical instructions
                </p>
              </div>
            </div>
          </div>

          {!material ? (
            <div className="py-4 text-xs text-slate-400">
              No PDF learning material has been uploaded for this experiment yet.
            </div>
          ) : material.pdfUrl ? (
            <div className="mx-auto w-full max-w-6xl">
              <Suspense
                fallback={(
                  <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-400">
                    <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                    <span>Loading PDF viewer...</span>
                  </div>
                )}
              >
                <PdfDocumentViewer pdfUrl={material.pdfUrl} />
              </Suspense>
            </div>
          ) : (
            <div className="py-4 text-xs text-slate-400">
              Replace the existing learning material with a PDF to view it here.
            </div>
          )}
        </section>

        {/* 3. PRACTICAL WORKFLOW CARDS (Reference Simulation vs Student Practice) */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>1. Lecturer Reference Simulation</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Explore the lecturer&apos;s master reference simulation inside the Virtual Lab workspace. Test how the circuit and Arduino firmware behave before creating your own copy.
              </p>
            </div>
            <button
              onClick={() => {
                setWorkspaceTab('reference');
                setViewMode('simulator');
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-curtin-burgundy hover:bg-curtin-burgundy-dark text-white font-bold text-xs transition flex items-center justify-center gap-2"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>View Reference Simulation</span>
            </button>
          </div>

          <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>2. My Practice Simulation</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {activeStudentProject
                  ? 'Your personal practice project is linked and ready. Open it to continue modifying your circuit and Arduino code.'
                  : 'Create your own independent copy of the reference simulation, modify the circuit and code, and save your project URL.'}
              </p>
            </div>
            <button
              onClick={() => {
                setWorkspaceTab('practice');
                setViewMode('simulator');
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition flex items-center justify-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{activeStudentProject ? 'Open My Practice Project' : 'Create Your Own Copy'}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
