import React, { useState } from 'react';
import { 
  Save, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle, 
  Eye
} from 'lucide-react';
import { useLabLaunch } from '../app/LabLaunchContext';
import { providerRegistry } from '../providers/provider-registry';
import { ExperimentMetadata } from '../types';

export const StaffExperimentEditor: React.FC = () => {
  const { activeExperiment, setViewMode } = useLabLaunch();

  const [formData, setFormData] = useState<ExperimentMetadata>({ ...activeExperiment });
  const [testValidation, setTestValidation] = useState<{ isValid: boolean; error?: string } | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const handleUrlChange = (url: string) => {
    setFormData((prev) => ({
      ...prev,
      referenceProject: {
        ...prev.referenceProject,
        publicUrl: url,
      },
    }));

    const adapter = providerRegistry.get(formData.referenceProject.providerId);
    if (adapter) {
      const res = adapter.validatePublicProjectUrl(url);
      setTestValidation(res);
      if (res.isValid) {
        const pid = adapter.extractProjectId(url) || '';
        const embed = adapter.resolveEmbedUrl(url) || '';
        setFormData((prev) => ({
          ...prev,
          referenceProject: {
            ...prev.referenceProject,
            projectId: pid,
            embedUrl: embed,
            isEmbedVerified: true,
          },
        }));
      }
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-900 text-slate-100 p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* HEADER */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono">
                Teaching Staff Administration
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-purple-950 text-purple-300 font-bold border border-purple-800">
                Lecturer Authoring Mode
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Configure Experiment #{formData.number}: {formData.title}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('simulator')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview in Simulator</span>
            </button>
            <button
              onClick={() => setViewMode('intro')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Exit Staff Editor</span>
            </button>
          </div>
        </div>

        {/* EDITOR FORM */}
        <form onSubmit={handleSave} className="space-y-6 text-xs">
          
          {/* SECTION 1: BASIC INFORMATION */}
          <div className="p-6 rounded-2xl bg-slate-800 border border-slate-700 space-y-4">
            <h3 className="font-bold text-sm text-white border-b border-slate-700 pb-2">
              1. Basic Experiment Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="font-semibold text-slate-300 block mb-1">Experiment Title:</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Unit Code:</label>
                <input
                  type="text"
                  value={formData.unitCode}
                  onChange={(e) => setFormData({ ...formData, unitCode: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Difficulty Level:</label>
                <select
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Estimated Minutes:</label>
                <input
                  type="number"
                  value={formData.estimatedMinutes}
                  onChange={(e) => setFormData({ ...formData, estimatedMinutes: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Publication Status:</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Experiment Overview:</label>
              <textarea
                value={formData.overview}
                onChange={(e) => setFormData({ ...formData, overview: e.target.value })}
                rows={3}
                className="w-full p-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* SECTION 2: SIMULATION PROVIDER CONFIGURATION */}
          <div className="p-6 rounded-2xl bg-slate-800 border border-slate-700 space-y-4">
            <div className="border-b border-slate-700 pb-2 flex items-center justify-between">
              <h3 className="font-bold text-sm text-white">
                2. Lecturer Simulation Project Configuration
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono border border-amber-500/40">
                Core Feature
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Simulation Provider:</label>
                <select
                  value={formData.referenceProject.providerId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      referenceProject: { ...formData.referenceProject, providerId: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none"
                >
                  <option value="wokwi">Wokwi Simulator (Verified)</option>
                  <option value="tinkercad" disabled>Tinkercad Circuits (Planned)</option>
                  <option value="makecode" disabled>Microsoft MakeCode (Planned)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-slate-300 block mb-1">
                  Public Lecturer Project URL:
                </label>
                <input
                  type="url"
                  value={formData.referenceProject.publicUrl}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="https://wokwi.com/projects/..."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  required
                />
              </div>
            </div>

            {/* Validation Feedback */}
            {testValidation && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
                  testValidation.isValid
                    ? 'bg-emerald-950/60 border-emerald-800 text-emerald-300'
                    : 'bg-rose-950/60 border-rose-800 text-rose-300'
                }`}
              >
                {testValidation.isValid ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                )}
                <span>
                  {testValidation.isValid
                    ? `URL Validated: Project ID '${formData.referenceProject.projectId}' resolved successfully.`
                    : testValidation.error}
                </span>
              </div>
            )}

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Embedding Security & Immutability:
              </span>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                The lecturer master URL is saved as the immutable reference copy. When students access the Virtual Lab, they will interact with this master project in Tab 1, and duplicate their own copy into Tab 2.
              </p>
            </div>
          </div>

          {/* SECTION 3: ASSESSMENT & RUBRIC CONFIGURATION */}
          <div className="p-6 rounded-2xl bg-slate-800 border border-slate-700 space-y-4">
            <h3 className="font-bold text-sm text-white border-b border-slate-700 pb-2">
              3. Assessment & Participation Marks
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Grading Mode:</label>
                <select
                  value={formData.assessmentConfig.isGraded ? 'graded' : 'ungraded'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      assessmentConfig: {
                        ...formData.assessmentConfig,
                        isGraded: e.target.value === 'graded',
                      },
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none"
                >
                  <option value="graded">Graded Practical Assignment</option>
                  <option value="ungraded">Ungraded Practical Exercise</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Total Available Marks:</label>
                <input
                  type="number"
                  value={formData.assessmentConfig.totalMarks}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      assessmentConfig: {
                        ...formData.assessmentConfig,
                        totalMarks: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* SAVE BUTTON */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-curtin-gold to-curtin-gold-dark hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg transition"
            >
              <Save className="w-4 h-4" />
              <span>Save & Update Experiment</span>
            </button>

            {saveSuccess && (
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold font-mono">
                <CheckCircle2 className="w-4 h-4" />
                <span>Experiment configuration saved!</span>
              </div>
            )}
          </div>

        </form>

      </div>
    </div>
  );
};
