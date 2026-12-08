import React, { useState } from 'react';
import {
  Play,
  ArrowRight,
  FileText,
  Download,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Presentation,
} from 'lucide-react';
import { useLabLaunch } from '../../app/LabLaunchContext';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const ExperimentIntroView: React.FC = () => {
  const {
    activeExperiment,
    isLoadingExperiments,
    experimentsError,
    setViewMode,
    setWorkspaceTab,
    activeStudentProject,
  } = useLabLaunch();

  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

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
  const slides = material?.slides || [];
  const safeSlideIndex = Math.min(currentSlideIndex, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeSlideIndex];

  return (
    <div className="flex-1 overflow-y-auto bg-slate-900 text-slate-100 p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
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

        {/* 2. LEARNING MATERIALS / UPLOADED POWERPOINT */}
        <section className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700/70 pb-4">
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

            {material && (
              <a
                href={material.downloadUrl}
                download={material.fileName}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow transition self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download {material.fileName}</span>
                <span className="text-[10px] font-mono opacity-80">
                  ({formatBytes(material.sizeBytes)})
                </span>
              </a>
            )}
          </div>

          {!material ? (
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700/60 text-xs text-slate-400 text-center">
              No PowerPoint presentation has been uploaded for this experiment yet. Follow the simulation workspace instructions below.
            </div>
          ) : material.previewSupported && slides.length > 0 && currentSlide ? (
            /* In-browser Slide Outline Preview for .pptx */
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono">
                  In-Browser Slide Preview &bull; Slide {currentSlide.slideNumber} of {slides.length}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setCurrentSlideIndex((i) => Math.max(0, i - 1))}
                    disabled={safeSlideIndex === 0}
                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white disabled:opacity-40 transition"
                    title="Previous Slide"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setCurrentSlideIndex((i) => Math.min(slides.length - 1, i + 1))}
                    disabled={safeSlideIndex >= slides.length - 1}
                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white disabled:opacity-40 transition"
                    title="Next Slide"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-5 rounded-xl bg-slate-950 border border-slate-700 min-h-[180px] space-y-3">
                <div className="text-sm sm:text-base font-bold text-amber-300 border-b border-slate-800 pb-2">
                  {currentSlide.title}
                </div>
                {currentSlide.lines.length > 0 ? (
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200 list-disc pl-5">
                    {currentSlide.lines.map((line, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {line}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400 italic">
                    Slide contains visual diagrams or embedded figures. Download the PowerPoint file above to view full graphics.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-700 text-xs text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-white">{material.fileName}</div>
                <div className="text-slate-400 mt-0.5">
                  In-browser slide preview is not available for this file format. Download the presentation to view all slides and diagrams.
                </div>
              </div>
              <a
                href={material.downloadUrl}
                download={material.fileName}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold border border-slate-600 inline-flex items-center gap-1.5 flex-shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Slides</span>
              </a>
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
