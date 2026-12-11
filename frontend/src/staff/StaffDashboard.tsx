import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  Globe,
  FileText,
  Presentation,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { ExperimentMetadata } from '../types';
import { apiClient } from '../services/api';
import { useLabLaunch } from '../app/LabLaunchContext';
import { useNavigate } from 'react-router-dom';

export const StaffDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { setEditingExperiment, previewExperiment, refreshExperiments } = useLabLaunch();

  const [staffExperiments, setStaffExperiments] = useState<ExperimentMetadata[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ExperimentMetadata | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadStaffExperiments = useCallback(async (query = '') => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await apiClient.getStaffExperiments(query);
      setStaffExperiments(list);
    } catch (err: any) {
      setError(err?.message || 'Failed to load experiments.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStaffExperiments();
  }, [loadStaffExperiments]);

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    void loadStaffExperiments(val);
  };

  const handleAddNew = () => {
    setEditingExperiment(null);
    navigate('/staff/experiments/new');
  };

  const handleEdit = (exp: ExperimentMetadata) => {
    setEditingExperiment(exp);
    navigate(`/staff/experiments/${encodeURIComponent(exp.id)}/edit`);
  };

  const handleToggleStatus = async (exp: ExperimentMetadata) => {
    const nextStatus = exp.status === 'published' ? 'draft' : 'published';
    try {
      await apiClient.updateExperimentStatus(exp.id, nextStatus);
      await loadStaffExperiments(searchQuery);
      await refreshExperiments();
      setStatusFeedback(
        nextStatus === 'published'
          ? `"${exp.title}" is now Published for students.`
          : `"${exp.title}" moved to Draft (hidden from students).`
      );
      setTimeout(() => setStatusFeedback(null), 3000);
    } catch (err: any) {
      setError(err?.message || 'Unable to update publication status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await apiClient.deleteExperiment(deleteTarget.id);
      setDeleteTarget(null);
      await loadStaffExperiments(searchQuery);
      await refreshExperiments();
      setStatusFeedback(`Deleted experiment "${deleteTarget.title}".`);
      setTimeout(() => setStatusFeedback(null), 3000);
    } catch (err: any) {
      setError(err?.message || 'Failed to delete experiment.');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleString('en-SG', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-900 text-slate-100 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* TOP HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono">
                ICTE5005 &bull; Staff Management
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-purple-950 text-purple-300 font-bold border border-purple-800">
                Lecturer Portal
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Experiment Management Dashboard
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Create, update, publish, or remove practical experiments, PDF learning materials, and simulation links.
            </p>
          </div>

          <button
            onClick={handleAddNew}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-curtin-gold to-curtin-gold-dark hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition flex-shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add New Experiment</span>
          </button>
        </div>

        {/* SEARCH & STATUS BAR */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search experiments by title..."
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="text-xs text-slate-400 font-mono">
            Showing {staffExperiments.length} experiment{staffExperiments.length === 1 ? '' : 's'}
          </div>
        </div>

        {/* ALERTS */}
        {statusFeedback && (
          <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{statusFeedback}</span>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* EXPERIMENTS TABLE */}
        {isLoading ? (
          <div className="p-12 flex items-center justify-center gap-2 text-slate-400 text-xs">
            <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
            <span>Loading experiments from database...</span>
          </div>
        ) : staffExperiments.length === 0 ? (
          <div className="p-12 rounded-2xl bg-slate-800/50 border border-slate-700/70 text-center space-y-3">
            <FileText className="w-10 h-10 text-slate-500 mx-auto" />
            <h3 className="text-sm font-bold text-slate-200">No experiments found</h3>
            <p className="text-xs text-slate-400">
              {searchQuery
                ? 'Try clearing your search filter or create a new experiment.'
                : 'Click "Add New Experiment" to create your first practical lab.'}
            </p>
          </div>
        ) : (
          <div className="bg-slate-800/70 border border-slate-700 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/70 border-b border-slate-700 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-4 font-bold">Experiment Title</th>
                    <th className="py-3.5 px-4 font-bold">Provider</th>
                    <th className="py-3.5 px-4 font-bold">Status</th>
                    <th className="py-3.5 px-4 font-bold">Last Updated</th>
                    <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60">
                  {staffExperiments.map((exp) => (
                    <tr key={exp.id} className="hover:bg-slate-800/90 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-100 text-sm">{exp.title}</div>
                        <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-400">
                          <span className="font-mono truncate max-w-xs">
                            {exp.referenceProject.publicUrl}
                          </span>
                          {exp.learningMaterial && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[10px]">
                              <Presentation className="w-3 h-3" />
                              <span className="truncate max-w-[140px]">
                                {exp.learningMaterial.fileName}
                              </span>
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-200 font-mono uppercase text-[10px]">
                          {exp.referenceProject.providerId}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => void handleToggleStatus(exp)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                            exp.status === 'published'
                              ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/70 hover:bg-emerald-900/70'
                              : 'bg-slate-900 text-slate-300 border-slate-600 hover:bg-slate-800'
                          }`}
                          title={
                            exp.status === 'published'
                              ? 'Click to unpublish (move to Draft)'
                              : 'Click to publish to students'
                          }
                        >
                          <Globe className="w-3 h-3" />
                          <span>{exp.status === 'published' ? 'Published' : 'Draft'}</span>
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                        {formatDate(exp.updatedAt)}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => { previewExperiment(exp); navigate(`/staff/experiments/${encodeURIComponent(exp.id)}/preview`); }}
                            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition"
                            title="Preview Student View"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleEdit(exp)}
                            className="p-2 rounded-lg bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-amber-400 border border-slate-700 transition"
                            title="Edit Experiment"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => setDeleteTarget(exp)}
                            className="p-2 rounded-lg bg-slate-900 hover:bg-rose-600 hover:text-white text-rose-400 border border-slate-700 transition"
                            title="Delete Experiment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-rose-800/70 rounded-2xl shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-rose-950 text-rose-400 border border-rose-800">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Delete Experiment?</h3>
                <p className="text-slate-300 mt-1 leading-relaxed">
                  Are you sure you want to permanently delete{' '}
                  <strong className="text-white">&ldquo;{deleteTarget.title}&rdquo;</strong>?
                </p>
                {deleteTarget.learningMaterial && (
                  <p className="text-amber-300 mt-2 text-[11px]">
                    Attached learning material ({deleteTarget.learningMaterial.fileName}) will also be deleted from storage.
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => void handleConfirmDelete()}
                disabled={isDeleting}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center gap-1.5"
              >
                {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
