import React, { useState } from 'react';
import {
  ExternalLink,
  Copy,
  AlertCircle,
  BookOpen,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Check,
  Download,
  Presentation,
  Loader2,
} from 'lucide-react';
import { useLabLaunch } from '../app/LabLaunchContext';
import { providerRegistry } from '../providers/provider-registry';

export const SimulationWorkspace: React.FC = () => {
  const {
    activeExperiment,
    workspaceTab,
    setWorkspaceTab,
    activeStudentProject,
    setStudentProjectUrl,
    clearStudentProject,
    setViewMode,
  } = useLabLaunch();

  const [inputUrl, setInputUrl] = useState<string>('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [isSavingUrl, setIsSavingUrl] = useState<boolean>(false);
  const [isLeftCollapsed, setIsLeftCollapsed] = useState<boolean>(false);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);

  if (!activeExperiment) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950 text-slate-400 text-sm">
        No experiment selected.
      </div>
    );
  }

  const adapter = providerRegistry.get(activeExperiment.referenceProject.providerId);
  const copyWorkflow = adapter?.getCopyWorkflow(activeExperiment.referenceProject.projectId);

  const handleLinkStudentProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError(null);
    setIsSavingUrl(true);
    try {
      const res = await setStudentProjectUrl(inputUrl);
      if (!res.success) {
        setUrlError(res.error || 'Failed to validate project URL.');
      } else {
        setInputUrl('');
      }
    } finally {
      setIsSavingUrl(false);
    }
  };

  const handleCopyLecturerUrl = () => {
    navigator.clipboard.writeText(activeExperiment.referenceProject.publicUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-slate-100 overflow-hidden select-none">
      {/* WORKSPACE TOP CONTROL BAR */}
      <div className="h-12 bg-slate-900 border-b border-slate-800 px-4 flex items-center justify-between text-xs flex-shrink-0 z-20">
        {/* SEGMENTED CONTROL: Reference vs Student Practice */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 shadow-inner">
            <button
              onClick={() => setWorkspaceTab('reference')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold transition ${
                workspaceTab === 'reference'
                  ? 'bg-curtin-burgundy text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>1. Reference Simulation</span>
              <span className="text-[10px] px-1 rounded bg-black/40 text-amber-300 font-mono hidden sm:inline">
                Lecturer Master
              </span>
            </button>

            <button
              onClick={() => setWorkspaceTab('practice')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold transition ${
                workspaceTab === 'practice'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>2. My Practice Simulation</span>
              {activeStudentProject ? (
                <span className="w-2 h-2 rounded-full bg-emerald-500" title="Practice project linked"></span>
              ) : (
                <span className="text-[10px] px-1 rounded bg-slate-800 text-slate-300 font-mono hidden sm:inline">
                  Create Copy
                </span>
              )}
            </button>
          </div>

          <span className="text-slate-500 hidden md:inline">|</span>

          <div className="hidden lg:flex items-center gap-1.5 text-[11px] text-slate-400">
            <span>Provider:</span>
            <span className="font-bold text-slate-200 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
              {adapter?.providerName || activeExperiment.referenceProject.providerId}
            </span>
          </div>
        </div>

        {/* RIGHT ACTIONS */}
        <div className="flex items-center gap-2">
          {workspaceTab === 'reference' ? (
            <>
              <a
                href={activeExperiment.referenceProject.publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition border border-slate-700 text-[11px]"
              >
                <span>Open in Provider</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>

              <button
                onClick={() => setWorkspaceTab('practice')}
                className="hidden sm:flex items-center gap-1 px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] transition shadow"
              >
                <span>Create Your Own Copy &rarr;</span>
              </button>
            </>
          ) : (
            activeStudentProject && (
              <a
                href={activeStudentProject.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition border border-slate-700 text-[11px]"
              >
                <span>Open My Copy in Provider</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            )
          )}
        </div>
      </div>

      {/* MAIN WORKSPACE BODY */}
      <div className="flex-1 flex overflow-hidden">
        {/* COLLAPSIBLE LEFT PANEL: Experiment Guide & Learning Materials */}
        {!isLeftCollapsed && (
          <aside className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col flex-shrink-0 text-xs z-10 shadow-lg">
            <div className="p-3 border-b border-slate-800 flex items-center justify-between bg-slate-950/60 font-semibold text-slate-300">
              <span className="flex items-center gap-1.5 text-amber-400">
                <BookOpen className="w-4 h-4" />
                <span>Experiment Guide</span>
              </span>
              <button
                onClick={() => setIsLeftCollapsed(true)}
                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
                title="Collapse Instructions"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
              {/* Mode Explanation */}
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Active Workspace Mode:
                </span>
                {workspaceTab === 'reference' ? (
                  <div className="text-amber-300 font-medium leading-relaxed">
                    Viewing Lecturer Reference Project. Test and observe the circuit before creating your own independent practice copy.
                  </div>
                ) : (
                  <div className="text-emerald-300 font-medium leading-relaxed">
                    My Practice Simulation. Work in your personal simulation project URL—your changes never overwrite the lecturer reference.
                  </div>
                )}
              </div>

              {/* Experiment Overview */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Overview
                </span>
                <h3 className="font-bold text-slate-100 text-xs">{activeExperiment.title}</h3>
                <p className="text-[11px] text-slate-300 leading-relaxed whitespace-pre-line">
                  {activeExperiment.overview}
                </p>
              </div>

              {/* Learning Material Card */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <Presentation className="w-3.5 h-3.5 text-amber-400" />
                  <span>Learning Material</span>
                </div>
                {activeExperiment.learningMaterial ? (
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold text-slate-200 truncate">
                      {activeExperiment.learningMaterial.fileName}
                    </div>
                    <div className="flex gap-2">
                      <a
                        href={activeExperiment.learningMaterial.downloadUrl}
                        download={activeExperiment.learningMaterial.fileName}
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] flex items-center justify-center gap-1 transition"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download</span>
                      </a>
                      <button
                        onClick={() => setViewMode('intro')}
                        className="py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] border border-slate-700"
                      >
                        Preview Slides
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500">No presentation attached.</p>
                )}
              </div>

              {/* Copy Workflow Steps */}
              {copyWorkflow && (
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-[11px]">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Practice Steps ({copyWorkflow.providerName})
                  </span>
                  <ol className="space-y-1.5 list-decimal pl-4 text-slate-300">
                    {copyWorkflow.steps.map((step, i) => (
                      <li key={i} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </aside>
        )}

        {isLeftCollapsed && (
          <button
            onClick={() => setIsLeftCollapsed(false)}
            className="w-6 bg-slate-900 border-r border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition z-10"
            title="Expand Experiment Guide"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* DOMINANT CENTRAL SIMULATION AREA */}
        <main className="flex-1 bg-slate-950 relative overflow-hidden flex flex-col">
          {workspaceTab === 'reference' ? (
            <div className="flex-1 flex flex-col relative overflow-hidden">
              <div className="h-8 bg-slate-900/90 border-b border-slate-800 px-4 flex items-center justify-between text-[11px] text-slate-300 select-none">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                  <span className="font-bold text-white">{activeExperiment.referenceProject.title}</span>
                  <span className="text-slate-500">&bull;</span>
                  <span className="text-slate-400 font-mono">Lecturer Reference</span>
                </div>

                <div className="flex items-center gap-2 text-slate-400 font-mono text-[10px]">
                  <span>ID: {activeExperiment.referenceProject.projectId}</span>
                  <button
                    onClick={handleCopyLecturerUrl}
                    className="p-1 hover:text-white flex items-center gap-1"
                    title="Copy Public Project URL"
                  >
                    {copiedUrl ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedUrl ? 'Copied' : 'Copy URL'}</span>
                  </button>
                </div>
              </div>

              <div className="flex-1 relative bg-slate-950 flex flex-col">
                <iframe
                  key={activeExperiment.referenceProject.projectId}
                  src={activeExperiment.referenceProject.embedUrl}
                  title={activeExperiment.referenceProject.title}
                  className="w-full h-full border-0 bg-slate-900"
                  allow="autoplay; encrypted-media; fullscreen"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col relative overflow-hidden">
              {activeStudentProject ? (
                <div className="flex-1 flex flex-col relative">
                  <div className="h-9 bg-slate-900/90 border-b border-slate-800 px-4 flex items-center justify-between text-[11px] text-slate-300">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span className="font-bold text-white">My Practice Project</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                        Saved to Profile
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-slate-400 font-mono text-[10px] truncate max-w-xs">
                        {activeStudentProject.projectUrl}
                      </span>
                      <button
                        onClick={() => void clearStudentProject()}
                        className="text-rose-400 hover:text-rose-300 text-[10px] font-semibold"
                      >
                        Change Project URL
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 relative bg-slate-950">
                    <iframe
                      key={activeStudentProject.projectUrl}
                      src={activeStudentProject.projectUrl}
                      title="Student Practice Simulation"
                      className="w-full h-full border-0 bg-slate-900"
                      allow="autoplay; encrypted-media; fullscreen"
                      sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto p-6 lg:p-8 flex items-center justify-center bg-slate-950">
                  <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
                    <div className="space-y-2 border-b border-slate-800 pb-4">
                      <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
                        <Sparkles className="w-4 h-4" />
                        <span>Independent Student Practice Workspace</span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white">
                        Create Your Own Project Copy
                      </h2>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Duplicate the lecturer&apos;s reference simulation into your own {adapter?.providerName || 'provider'} workspace, then paste your personal project URL below to load and save it here.
                      </p>
                    </div>

                    <div className="space-y-3.5 text-xs">
                      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                        <div className="flex items-center gap-2 font-bold text-slate-100">
                          <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 font-bold flex items-center justify-center text-[10px]">
                            1
                          </span>
                          <span>Open Lecturer Reference Project</span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Open the master project in a new tab to create an independent copy.
                        </p>
                        <a
                          href={activeExperiment.referenceProject.publicUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs border border-slate-700 transition"
                        >
                          <span>Open Reference Project (New Tab)</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                        <div className="flex items-center gap-2 font-bold text-slate-100">
                          <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 font-bold flex items-center justify-center text-[10px]">
                            2
                          </span>
                          <span>Duplicate &amp; Save Your Own Copy</span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          In Wokwi, click <strong>Duplicate</strong> (or <strong>Save &rarr; Save Copy</strong>). You will receive a new unique share URL.
                        </p>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                        <div className="flex items-center gap-2 font-bold text-slate-100">
                          <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 font-bold flex items-center justify-center text-[10px]">
                            3
                          </span>
                          <span>Paste &amp; Save Your Personal Project URL</span>
                        </div>

                        <form onSubmit={(e) => void handleLinkStudentProject(e)} className="space-y-3">
                          <div className="flex gap-2">
                            <input
                              type="url"
                              value={inputUrl}
                              onChange={(e) => setInputUrl(e.target.value)}
                              placeholder="https://wokwi.com/projects/..."
                              className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 font-mono"
                              required
                            />
                            <button
                              type="submit"
                              disabled={isSavingUrl}
                              className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs transition shadow flex items-center gap-1.5"
                            >
                              {isSavingUrl && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                              <span>Link &amp; Load</span>
                            </button>
                          </div>

                          {urlError && (
                            <div className="p-2 rounded bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-1.5">
                              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
                              <span>{urlError}</span>
                            </div>
                          )}
                        </form>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
