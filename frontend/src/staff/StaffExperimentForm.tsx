import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Upload,
  Presentation,
  Trash2,
  Save,
  Loader2,
  Globe,
} from 'lucide-react';
import { useLabLaunch } from '../app/LabLaunchContext';
import { providerRegistry } from '../providers/provider-registry';
import { apiClient } from '../services/api';

const MAX_PPT_SIZE_BYTES = 25 * 1024 * 1024;

export const StaffExperimentForm: React.FC = () => {
  const { editingExperiment, setEditingExperiment, setViewMode, refreshExperiments } = useLabLaunch();

  const isEditing = Boolean(editingExperiment);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState(editingExperiment?.title || '');
  const [overview, setOverview] = useState(editingExperiment?.overview || '');
  const [providerId, setProviderId] = useState(editingExperiment?.referenceProject.providerId || 'wokwi');
  const [publicUrl, setPublicUrl] = useState(editingExperiment?.referenceProject.publicUrl || '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [removeExistingMaterial, setRemoveExistingMaterial] = useState(false);

  const [urlValidation, setUrlValidation] = useState<{
    isValid: boolean;
    projectId?: string | null;
    error?: string;
  } | null>(() => {
    if (!editingExperiment) return null;
    const adapter = providerRegistry.get(editingExperiment.referenceProject.providerId);
    if (!adapter) return null;
    return {
      ...adapter.validatePublicProjectUrl(editingExperiment.referenceProject.publicUrl),
      projectId: editingExperiment.referenceProject.projectId,
    };
  });

  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleUrlChange = (val: string) => {
    setPublicUrl(val);
    if (!val.trim()) {
      setUrlValidation(null);
      return;
    }
    const adapter = providerRegistry.get(providerId);
    if (adapter) {
      const check = adapter.validatePublicProjectUrl(val);
      setUrlValidation({
        isValid: check.isValid,
        error: check.error,
        projectId: check.isValid ? adapter.extractProjectId(val) : null,
      });
    }
  };

  const handleFileSelected = (file: File | undefined) => {
    setFileError(null);
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.ppt') && !lowerName.endsWith('.pptx')) {
      setFileError('Invalid file format. Only .ppt and .pptx PowerPoint presentations are accepted.');
      return;
    }

    if (file.size > MAX_PPT_SIZE_BYTES) {
      setFileError('File exceeds maximum limit of 25 MB.');
      return;
    }

    setSelectedFile(file);
    setRemoveExistingMaterial(false);
  };

  const handleSubmitForm = async (targetStatus: 'published' | 'draft') => {
    setSubmitError(null);

    if (!title.trim()) {
      setSubmitError('Experiment Title is required.');
      return;
    }
    if (!overview.trim()) {
      setSubmitError('Experiment Overview is required.');
      return;
    }

    const adapter = providerRegistry.get(providerId);
    const urlCheck = adapter?.validatePublicProjectUrl(publicUrl);
    if (!urlCheck?.isValid) {
      setSubmitError(urlCheck?.error || 'Please provide a valid simulation project URL.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('overview', overview.trim());
    formData.append('providerId', providerId);
    formData.append('referenceProjectUrl', publicUrl.trim());
    formData.append('status', targetStatus);

    if (selectedFile) {
      formData.append('presentation', selectedFile);
    } else if (removeExistingMaterial) {
      formData.append('removePresentation', 'true');
    }

    setIsSaving(true);
    try {
      if (isEditing && editingExperiment) {
        await apiClient.updateExperiment(editingExperiment.id, formData);
      } else {
        await apiClient.createExperiment(formData);
      }
      await refreshExperiments();
      setEditingExperiment(null);
      setViewMode('staff_dashboard');
    } catch (err: any) {
      setSubmitError(err?.message || 'Failed to save experiment.');
    } finally {
      setIsSaving(false);
    }
  };

  const existingMaterial = !removeExistingMaterial ? editingExperiment?.learningMaterial : null;

  return (
    <div className="flex-1 overflow-y-auto bg-slate-900 text-slate-100 p-6 lg:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono">
              ICTE5005 &bull; Staff Portal
            </span>
            <h1 className="text-2xl font-extrabold text-white mt-1">
              {isEditing ? `Edit Experiment: ${editingExperiment?.title}` : 'Create New Practical Experiment'}
            </h1>
          </div>

          <button
            onClick={() => {
              setEditingExperiment(null);
              setViewMode('staff_dashboard');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmitForm('published');
          }}
          className="space-y-6 text-xs"
        >
          {/* SECTION 1: BASIC EXPERIMENT INFORMATION */}
          <div className="p-6 rounded-2xl bg-slate-800 border border-slate-700 space-y-4">
            <h2 className="font-bold text-sm text-white border-b border-slate-700 pb-2">
              1. Basic Experiment Information
            </h2>

            <div>
              <label className="font-semibold text-slate-200 block mb-1.5">
                Experiment Title <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Experiment 03: Servo Motor Control with PWM"
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                required
              />
            </div>

            <div>
              <label className="font-semibold text-slate-200 block mb-1.5">
                Experiment Overview <span className="text-rose-400">*</span>
              </label>
              <textarea
                value={overview}
                onChange={(e) => setOverview(e.target.value)}
                rows={4}
                placeholder="Describe what students will learn and practise in this experiment..."
                className="w-full p-3.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400 leading-relaxed"
                required
              />
            </div>
          </div>

          {/* SECTION 2: LEARNING MATERIALS (POWERPOINT UPLOAD) */}
          <div className="p-6 rounded-2xl bg-slate-800 border border-slate-700 space-y-4">
            <div className="border-b border-slate-700 pb-2 flex items-center justify-between">
              <h2 className="font-bold text-sm text-white">2. Learning Materials (PowerPoint)</h2>
              <span className="text-[10px] font-mono text-slate-400">Accepts .ppt, .pptx (max 25 MB)</span>
            </div>

            <p className="text-slate-300 leading-relaxed">
              Upload your lecture/lab PowerPoint slides containing practical instructions, circuit diagrams, and explanations. Students can preview or download it directly from the experiment page.
            </p>

            {/* Current or Selected File Display */}
            {(selectedFile || existingMaterial) && (
              <div className="p-3.5 rounded-xl bg-slate-900 border border-amber-500/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Presentation className="w-5 h-5 text-amber-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <div className="font-bold text-slate-100 truncate">
                      {selectedFile ? selectedFile.name : existingMaterial?.fileName}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {selectedFile
                        ? `New upload (${(selectedFile.size / 1024).toFixed(1)} KB)`
                        : `Currently stored (${((existingMaterial?.sizeBytes || 0) / 1024).toFixed(1)} KB)`}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-[11px] font-semibold"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      setRemoveExistingMaterial(true);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="p-1.5 rounded bg-slate-800 hover:bg-rose-600 text-rose-400 hover:text-white border border-slate-700 transition"
                    title="Remove Presentation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Hidden File Input + Upload Trigger */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
              onChange={(e) => handleFileSelected(e.target.files?.[0])}
              className="hidden"
            />

            {!selectedFile && !existingMaterial && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-6 px-4 rounded-xl border-2 border-dashed border-slate-600 hover:border-amber-400 bg-slate-900/50 hover:bg-slate-900 transition flex flex-col items-center justify-center gap-2 text-slate-300"
              >
                <Upload className="w-6 h-6 text-amber-400" />
                <span className="font-bold">Click to Upload PowerPoint (.ppt / .pptx)</span>
                <span className="text-[11px] text-slate-400">Optional &bull; Maximum file size 25 MB</span>
              </button>
            )}

            {fileError && (
              <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>{fileError}</span>
              </div>
            )}
          </div>

          {/* SECTION 3: LECTURER SIMULATION PROJECT CONFIGURATION */}
          <div className="p-6 rounded-2xl bg-slate-800 border border-slate-700 space-y-4">
            <h2 className="font-bold text-sm text-white border-b border-slate-700 pb-2">
              3. Lecturer Simulation Project Configuration
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="font-semibold text-slate-200 block mb-1.5">
                  Simulation Provider
                </label>
                <select
                  value={providerId}
                  onChange={(e) => setProviderId(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-amber-400"
                >
                  <option value="wokwi">Wokwi Simulator</option>
                  <option value="tinkercad" disabled>
                    Tinkercad Circuits (Planned)
                  </option>
                  <option value="makecode" disabled>
                    Microsoft MakeCode (Planned)
                  </option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-slate-200 block mb-1.5">
                  Public Lecturer Simulation Project URL <span className="text-rose-400">*</span>
                </label>
                <input
                  type="url"
                  value={publicUrl}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="https://wokwi.com/projects/328451800839488084"
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 font-mono placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  required
                />
              </div>
            </div>

            {urlValidation && (
              <div
                className={`p-3 rounded-xl border flex items-center gap-2 ${
                  urlValidation.isValid
                    ? 'bg-emerald-950/60 border-emerald-800 text-emerald-300'
                    : 'bg-rose-950/60 border-rose-800 text-rose-300'
                }`}
              >
                {urlValidation.isValid ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                )}
                <span>
                  {urlValidation.isValid
                    ? `Verified Wokwi project ID: ${urlValidation.projectId}`
                    : urlValidation.error}
                </span>
              </div>
            )}
          </div>

          {submitError && (
            <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {/* SECTION 4: SAVE AND PUBLISH */}
          <div className="p-6 rounded-2xl bg-slate-800 border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-slate-300">
              <div className="font-bold text-white text-sm">4. Save &amp; Publish</div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Publishing immediately makes this experiment visible on the student Virtual Lab page.
              </p>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSubmitForm('draft')}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-700 text-slate-200 font-semibold border border-slate-700 transition flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save as Draft</span>
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-gradient-to-r from-curtin-gold to-curtin-gold-dark hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-slate-950 font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Globe className="w-4 h-4" />
                )}
                <span>Save and Publish Experiment</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
