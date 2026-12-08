import React, { useState } from 'react';
import { ShieldAlert, Lock, User, AlertCircle, LogOut, ArrowLeft } from 'lucide-react';
import { useLabLaunch } from '../app/LabLaunchContext';
import { StaffDashboard } from './StaffDashboard';
import { StaffExperimentForm } from './StaffExperimentForm';

export const StaffPortalView: React.FC = () => {
  const { currentUser, isLoadingAuth, viewMode, setViewMode, login, logout } = useLabLaunch();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  if (isLoadingAuth) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-900 text-slate-400 text-xs">
        Verifying session permissions...
      </div>
    );
  }

  // Case 1: Logged in as Student -> Hard Access Denied
  if (currentUser && currentUser.role !== 'staff') {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-900 p-6">
        <div className="max-w-md w-full bg-slate-800 border border-rose-800/70 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-rose-950 border border-rose-800 text-rose-400 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-extrabold text-white">403 &bull; Staff Access Restricted</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            You are currently signed in as a <strong>Student</strong> (<code>{currentUser.username}</code>).
            Student accounts are not permitted to access Staff Experiment Management or modify experiments.
          </p>
          <div className="flex items-center justify-center gap-2 pt-2 text-xs">
            <button
              onClick={() => setViewMode('intro')}
              className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-semibold flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Student Lab</span>
            </button>
            <button
              onClick={() => void logout()}
              className="px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-semibold flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Case 2: Unauthenticated -> Staff Sign In Required
  if (!currentUser) {
    const handleStaffLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoginError(null);
      setIsLoggingIn(true);
      try {
        const user = await login(username, password);
        if (user.role !== 'staff') {
          setLoginError('Access denied: This account does not have Staff permissions.');
        }
      } catch (err: any) {
        setLoginError(err?.message || 'Invalid credentials.');
      } finally {
        setIsLoggingIn(false);
      }
    };

    return (
      <div className="flex-1 flex items-center justify-center bg-slate-900 p-6">
        <div className="max-w-md w-full bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-5 shadow-2xl text-xs">
          <div className="text-center space-y-2 border-b border-slate-700 pb-4">
            <div className="w-11 h-11 rounded-xl bg-purple-950 border border-purple-700 text-purple-300 flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-extrabold text-white">Staff Authentication Required</h2>
            <p className="text-slate-400">
              Sign in with an authorised teaching staff account to manage ICTE5005 experiments.
            </p>
          </div>

          <form onSubmit={(e) => void handleStaffLogin(e)} className="space-y-3.5">
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Staff Username</label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="lecturer"
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  required
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Password</label>
              <div className="relative">
                <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  required
                />
              </div>
            </div>

            {loginError && (
              <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-400 flex justify-between">
              <span>Demo Staff Account:</span>
              <span className="text-amber-300">lecturer / curtin-staff-2026</span>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setViewMode('intro')}
                className="text-slate-400 hover:text-white font-semibold"
              >
                &larr; Back to Lab
              </button>
              <button
                type="submit"
                disabled={isLoggingIn}
                className="px-5 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold transition"
              >
                {isLoggingIn ? 'Signing In...' : 'Sign In as Staff'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Case 3: Authenticated Staff -> Render Dashboard or Create/Edit Form
  return viewMode === 'staff_form' ? <StaffExperimentForm /> : <StaffDashboard />;
};
