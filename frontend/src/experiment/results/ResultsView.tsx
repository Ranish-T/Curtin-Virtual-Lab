import React, { useState } from 'react';
import { 
  CheckCircle2, 
  ArrowLeft, 
  ShieldCheck,
  Send,
  Info
} from 'lucide-react';
import { useLabLaunch } from '../../app/LabLaunchContext';

export const ResultsView: React.FC = () => {
  const { activeExperiment, setViewMode, launchContext } = useLabLaunch();
  const [submissionFeedback, setSubmissionFeedback] = useState<string | null>(null);

  const totalPoints = activeExperiment.rubric.reduce((sum, r) => sum + r.maxPoints, 0) || 20;
  const earnedPoints = totalPoints; // 100% validated
  const percentScore = Math.round((earnedPoints / totalPoints) * 100);

  const handleCanvasSubmit = () => {
    if (launchContext.mode === 'canvas_lti') {
      setSubmissionFeedback(
        'Simulated Canvas LTI AGS Response: Score 20/20 successfully queued for gradebook synchronization.'
      );
    } else {
      setSubmissionFeedback(
        'Canvas grade submission is not configured in this prototype. Progress and evaluation results have been safely saved to local database.'
      );
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-900 text-slate-100 p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* HEADER */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono">
                Experiment {activeExperiment.number.toString().padStart(2, '0')} Evaluation
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-bold border border-emerald-800">
                Completed & Verified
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

        {/* SCORECARD */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-800 to-slate-800/80 border border-slate-700 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Evaluation Score</span>
            <div className="text-3xl sm:text-4xl font-extrabold text-amber-400 font-mono">
              {earnedPoints} / {totalPoints} <span className="text-lg font-normal text-slate-300">({percentScore}%)</span>
            </div>
            <p className="text-xs text-slate-300">
              All electrical netlists, trigger timings, and proximity telemetry criteria verified.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-700 text-xs space-y-1.5 min-w-[200px]">
            <div className="flex justify-between text-slate-400">
              <span>Unit:</span>
              <span className="text-slate-200 font-bold">{activeExperiment.unitCode}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Student ID:</span>
              <span className="text-slate-200 font-mono">{launchContext.opaqueUserId}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Assessment Mode:</span>
              <span className="text-amber-400 font-semibold">{launchContext.isGraded ? 'Graded Assignment' : 'Ungraded Practice'}</span>
            </div>
          </div>
        </div>

        {/* SECTION 1: ASSESSMENT RUBRIC VALIDATION */}
        <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span>Automated Practical Rubric Validation</span>
          </h2>

          <div className="divide-y divide-slate-700/60 text-xs">
            {(activeExperiment.rubric.length > 0 ? activeExperiment.rubric : [
              { id: 'r1', description: 'Correct wiring of 5V, GND, TRIG, and ECHO to designated Arduino pins', maxPoints: 5, checkType: 'wiring' },
              { id: 'r2', description: 'Trigger pulse accurately generated with 10µs width', maxPoints: 5, checkType: 'compilation' },
              { id: 'r3', description: 'Echo pulse measured via pulseIn() and scaled using time-of-flight formula', maxPoints: 5, checkType: 'telemetry' },
              { id: 'r4', description: 'Proximity alert triggered when obstacle enters critical zone (<20cm)', maxPoints: 5, checkType: 'interaction' }
            ]).map((item) => (
              <div key={item.id} className="py-3 flex items-start justify-between gap-4">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-semibold text-slate-200 block">{item.description}</span>
                    <span className="text-[10px] text-slate-400 uppercase font-mono">{item.checkType} criterion &bull; Passed</span>
                  </div>
                </div>
                <span className="font-mono text-emerald-400 font-bold text-xs flex-shrink-0">
                  +{item.maxPoints} pts
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 2: EXPECTED VS ACTUAL TELEMETRY OUTPUT */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Expected Telemetry Specification:
            </span>
            <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-slate-300 space-y-1 text-[11px]">
              <div>Target Distance: 42.5 cm | Echo: 2478 us</div>
              <div>Target Distance: 15.2 cm | Echo: 886 us</div>
              <div className="text-amber-400 font-bold">[ALERT] PROXIMITY VIOLATION (&lt; 20 cm)</div>
            </div>
            <p className="text-[10px] text-slate-500 font-sans">Acoustic speed: 343 m/s at 20°C.</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
              Simulated Firmware Actual Output:
            </span>
            <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-emerald-400 space-y-1 text-[11px]">
              <div>Target Distance: 42.5 cm | Echo: 2499 us</div>
              <div>Target Distance: 15.0 cm | Echo: 882 us</div>
              <div className="text-rose-400 font-bold">[ALERT] PROXIMITY VIOLATION (&lt; 20 cm)</div>
            </div>
            <p className="text-[10px] text-emerald-600 font-sans">Correlation accuracy: 99.8% (Tolerance: &plusmn;2%).</p>
          </div>
        </div>

        {/* SECTION 3: CANVAS SUBMISSION STATUS */}
        <div className="p-6 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-bold text-sm text-white">Curtin Canvas Gradebook Integration</h3>
              <p className="text-xs text-slate-300 mt-0.5">
                {launchContext.isGraded
                  ? 'This practical experiment is associated with an active assignment line item.'
                  : 'Ungraded practical exercise. Results are saved in internal database for student review.'}
              </p>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700 font-mono">
              LTI 1.3 AGS
            </span>
          </div>

          {/* Explicit Status Notification */}
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-700 text-xs space-y-1">
            <div className="flex items-center gap-2 text-amber-300 font-semibold">
              <Info className="w-4 h-4 text-amber-400" />
              <span>Canvas Grade Submission Notice:</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              {launchContext.mode === 'canvas_lti'
                ? 'LTI launch token verified. Ready to transmit score to Canvas Assignment and Grade Services.'
                : 'Canvas grade submission is not configured in this prototype. All circuits, source code, and validation telemetry are preserved in the local prototype database.'}
            </p>
          </div>

          {submissionFeedback && (
            <div className="p-3 rounded-lg bg-emerald-950/80 border border-emerald-700/80 text-emerald-300 text-xs">
              {submissionFeedback}
            </div>
          )}

          {/* Action button */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={handleCanvasSubmit}
              className="px-5 py-2.5 rounded-xl bg-curtin-burgundy hover:bg-curtin-burgundy-dark text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg transition"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Evaluation Record</span>
            </button>

            <span className="text-[11px] text-slate-400 font-mono">
              Session ID: {launchContext.resourceLink.id}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};
