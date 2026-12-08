import React, { useState } from 'react';
import { 
  ArrowLeft, 
  ShieldCheck, 
  Send, 
  Info, 
  ExternalLink,
  Upload,
  CheckCircle2
} from 'lucide-react';
import { useLabLaunch } from '../../app/LabLaunchContext';

export const ResultsView: React.FC = () => {
  const { 
    activeExperiment, 
    setViewMode, 
    launchContext,
    activeStudentProject,
    activeSubmission,
    submitStudentEvidence
  } = useLabLaunch();

  const [reflectionText, setReflectionText] = useState<string>(activeSubmission?.studentReflection || '');
  const [screenshotNote, setScreenshotNote] = useState<string>(activeSubmission?.circuitScreenshotName || '');
  const [isSubmittedLocal, setIsSubmittedLocal] = useState<boolean>(Boolean(activeSubmission));

  const totalPoints = activeExperiment.assessmentConfig.totalMarks;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudentProject) {
      alert('Please create and link your practice simulation project before submitting.');
      setViewMode('simulator');
      return;
    }

    submitStudentEvidence(reflectionText, screenshotNote || 'circuit_evidence.png');
    setIsSubmittedLocal(true);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-900 text-slate-100 p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* HEADER */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono">
                Experiment {activeExperiment.number.toString().padStart(2, '0')} Practical Assessment
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold border ${
                isSubmittedLocal
                  ? 'bg-amber-950 text-amber-300 border-amber-800'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}>
                {isSubmittedLocal ? 'Submitted &bull; Pending Instructor Evaluation' : 'In Progress &bull; Submission Required'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              {activeExperiment.title}
            </h1>
          </div>

          <button
            onClick={() => setViewMode('simulator')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Simulator</span>
          </button>
        </div>

        {/* STATUS SCORECARD */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-800 to-slate-800/80 border border-slate-700 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Assessment Status</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-100 font-mono">
              {isSubmittedLocal ? (
                <span className="text-amber-400">Under Review <span className="text-sm font-normal text-slate-400">(-- / {totalPoints} pts)</span></span>
              ) : (
                <span className="text-slate-400">Pending Submission <span className="text-sm font-normal text-slate-500">(-- / {totalPoints} pts)</span></span>
              )}
            </div>
            <p className="text-xs text-slate-300">
              {isSubmittedLocal 
                ? 'Your student project URL and practical reflection have been recorded for instructor review.' 
                : 'Link your personal Wokwi project and provide your reflection below to complete this lab.'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-700 text-xs space-y-1.5 min-w-[220px]">
            <div className="flex justify-between text-slate-400">
              <span>Course Unit:</span>
              <span className="text-slate-200 font-bold">{activeExperiment.unitCode}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Student ID:</span>
              <span className="text-slate-200 font-mono">{launchContext.opaqueUserId}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Assessment Type:</span>
              <span className="text-amber-400 font-semibold">{launchContext.isGraded ? 'Graded Assignment' : 'Ungraded Practice'}</span>
            </div>
          </div>
        </div>

        {/* SECTION 1: ASSESSMENT RUBRIC SPECIFICATIONS */}
        <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <span>Configured Assessment Criteria (Instructor Rubric)</span>
          </h2>

          <div className="divide-y divide-slate-700/60 text-xs">
            {activeExperiment.rubric.map((item) => (
              <div key={item.id} className="py-3 flex items-start justify-between gap-4">
                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-slate-500 mt-1.5 flex-shrink-0"></span>
                  <div>
                    <span className="font-semibold text-slate-200 block">{item.description}</span>
                    <span className="text-[10px] text-slate-400 uppercase font-mono">{item.checkType} criterion &bull; Evaluated on submission</span>
                  </div>
                </div>
                <span className="font-mono text-slate-300 font-bold text-xs flex-shrink-0">
                  {item.maxPoints} pts
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 2: STUDENT EVIDENCE SUBMISSION FORM */}
        <div className="p-6 rounded-2xl bg-slate-800 border border-slate-700 space-y-5">
          <div className="border-b border-slate-700 pb-3">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-curtin-gold" />
              <span>Submit Practical Evidence</span>
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              Provide your personal simulation project URL and practical observations for assessment.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Linked Project URL */}
            <div>
              <label className="font-semibold text-slate-200 block mb-1">
                Linked Student Project URL:
              </label>
              {activeStudentProject ? (
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-between text-xs font-mono">
                  <span className="text-emerald-400 truncate">{activeStudentProject.projectUrl}</span>
                  <a
                    href={activeStudentProject.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-white flex items-center gap-1 text-[11px] font-sans ml-2"
                  >
                    <span>Verify Link</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-800 text-rose-300 flex items-center justify-between">
                  <span>No student practice project linked yet.</span>
                  <button
                    type="button"
                    onClick={() => setViewMode('simulator')}
                    className="px-2.5 py-1 rounded bg-rose-900 text-white font-bold text-[11px]"
                  >
                    Link in Simulator &rarr;
                  </button>
                </div>
              )}
            </div>

            {/* Reflection / Code Explanation */}
            <div>
              <label className="font-semibold text-slate-200 block mb-1">
                Technical Reflection & Circuit Observations:
              </label>
              <textarea
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                rows={4}
                placeholder="Explain your circuit connections, resistor calculations, and observed hardware behavior..."
                className="w-full p-3 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                required
              />
            </div>

            {/* Evidence Note */}
            <div>
              <label className="font-semibold text-slate-200 block mb-1">
                Circuit Screenshot / Attachment Reference:
              </label>
              <input
                type="text"
                value={screenshotNote}
                onChange={(e) => setScreenshotNote(e.target.value)}
                placeholder="e.g. exp01_circuit_wiring.png"
                className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>

            {/* Notice */}
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-700 space-y-1">
              <div className="flex items-center gap-2 text-amber-300 font-semibold">
                <Info className="w-4 h-4 text-amber-400" />
                <span>Prototype Mode Notice:</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Canvas grade submission is not configured in this prototype. Your submission evidence and project link are saved in the local database.
              </p>
            </div>

            {/* Submit Button */}
            <div className="pt-2 flex items-center justify-between">
              <button
                type="submit"
                disabled={!activeStudentProject}
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmittedLocal ? 'Update Practical Submission' : 'Submit Lab for Assessment'}</span>
              </button>

              {isSubmittedLocal && (
                <span className="text-emerald-400 font-mono text-[11px] flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submission Recorded</span>
                </span>
              )}
            </div>
          </form>
        </div>

      </div>
    </div>
  );
};
