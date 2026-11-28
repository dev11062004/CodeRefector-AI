import React, { useState } from 'react';
import {
  GitMerge,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Zap,
  Lock,
  X,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { AutoMergeGateStatus } from '../types';
import { api } from '../services/api';
import { Card } from './ui/Card';
import { Button } from './ui/Button';

interface AutoMergeGateCardProps {
  prId: number;
  initialGateStatus?: AutoMergeGateStatus;
  status: string;
  mergedAt?: string | null;
  mergedBy?: string | null;
  mergeCommitSha?: string | null;
  onMergedSuccess?: () => void;
}

export const AutoMergeGateCard: React.FC<AutoMergeGateCardProps> = ({
  prId,
  initialGateStatus,
  status,
  mergedAt,
  mergedBy,
  mergeCommitSha,
  onMergedSuccess,
}) => {
  const [gate, setGate] = useState<AutoMergeGateStatus | undefined>(initialGateStatus);
  const [toggling, setToggling] = useState(false);
  const [showForceModal, setShowForceModal] = useState(false);
  const [forceReason, setForceReason] = useState('');
  const [forceMerging, setForceMerging] = useState(false);
  const [forceError, setForceError] = useState<string | null>(null);

  const isMerged = status === 'merged';
  const autoMergeEnabled = gate ? gate.auto_merge_enabled : true;

  const counts = gate?.severities || {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    total: 0,
  };

  const isClean =
    counts.critical === 0 &&
    counts.high === 0 &&
    counts.medium === 0 &&
    counts.low === 0;

  const handleToggleAutoMerge = async () => {
    setToggling(true);
    try {
      const res = await api.toggleAutoMerge(prId);
      if (gate) {
        setGate({
          ...gate,
          auto_merge_enabled: res.auto_merge_enabled,
          is_eligible: isClean && status === 'open' && res.auto_merge_enabled,
        });
      }
    } catch (e) {
      console.error('Failed to toggle auto-merge', e);
    } finally {
      setToggling(false);
    }
  };

  const handleForceMerge = async () => {
    setForceMerging(true);
    setForceError(null);
    try {
      const res = await api.forceMergePR(prId, forceReason);
      if (res.success) {
        setShowForceModal(false);
        if (onMergedSuccess) {
          onMergedSuccess();
        }
      }
    } catch (err: any) {
      setForceError(err.message || 'Failed to force merge PR');
    } finally {
      setForceMerging(false);
    }
  };

  // State A: PR is already merged
  if (isMerged) {
    const isForceMerged = mergedBy?.toLowerCase().includes('force');
    return (
      <Card
        elevation="default"
        className={`p-6 border ${
          isForceMerged
            ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-500/30'
            : 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-500/30'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isForceMerged
                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                  : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
              }`}
            >
              <GitMerge className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                  {isForceMerged ? 'Pull Request Force-Merged' : 'Pull Request Auto-Merged'}
                </h3>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                    isForceMerged
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40'
                      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                  }`}
                >
                  {isForceMerged ? 'Manual Override' : '0 Defects Verified'}
                </span>
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-1">
                Merged by <span className="font-semibold text-neutral-900 dark:text-white">{mergedBy || 'CodeRefactor AI'}</span>
                {mergedAt && ` on ${new Date(mergedAt).toLocaleDateString()}`}
                {mergeCommitSha && (
                  <span className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400 ml-2">
                    ({mergeCommitSha.slice(0, 8)})
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              Merged into base branch
            </span>
          </div>
        </div>
      </Card>
    );
  }

  // State B: PR is open - Show Quality Gate Checklist & Controls
  return (
    <>
      <Card elevation="default" className="p-6 space-y-5">
        {/* Header with Title and Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-600 dark:text-violet-400">
              <GitMerge className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">Auto-Merge Quality Gate</h3>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700">
                  Strict Rule: 0 Findings
                </span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Automatically merges when Critical, High, Medium, and Low findings all reach 0.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleAutoMerge}
              disabled={toggling}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                autoMergeEnabled
                  ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/40 hover:bg-violet-500/25'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              {autoMergeEnabled ? (
                <ToggleRight className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              ) : (
                <ToggleLeft className="w-4 h-4 text-neutral-400" />
              )}
              <span>{autoMergeEnabled ? 'Auto-Merge: ON' : 'Auto-Merge: OFF'}</span>
            </button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowForceModal(true)}
              className="border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 hover:border-amber-500/60"
              icon={<Zap className="w-3.5 h-3.5 text-amber-500" />}
            >
              <span>Force Merge</span>
            </Button>
          </div>
        </div>

        {/* Quality Gate Zero-Tolerance Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Critical */}
          <div
            className={`p-3 rounded-xl border transition-all ${
              counts.critical === 0
                ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-500/30'
                : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-500/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300">Critical</span>
              {counts.critical === 0 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-500" />
              )}
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-neutral-900 dark:text-white">{counts.critical}</span>
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">/ 0 required</span>
            </div>
          </div>

          {/* High */}
          <div
            className={`p-3 rounded-xl border transition-all ${
              counts.high === 0
                ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-500/30'
                : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-500/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300">High</span>
              {counts.high === 0 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <XCircle className="w-4 h-4 text-amber-500" />
              )}
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-neutral-900 dark:text-white">{counts.high}</span>
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">/ 0 required</span>
            </div>
          </div>

          {/* Medium */}
          <div
            className={`p-3 rounded-xl border transition-all ${
              counts.medium === 0
                ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-500/30'
                : 'bg-yellow-50/70 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-500/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300">Medium</span>
              {counts.medium === 0 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <XCircle className="w-4 h-4 text-yellow-500" />
              )}
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-neutral-900 dark:text-white">{counts.medium}</span>
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">/ 0 required</span>
            </div>
          </div>

          {/* Low */}
          <div
            className={`p-3 rounded-xl border transition-all ${
              counts.low === 0
                ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-500/30'
                : 'bg-violet-50/70 dark:bg-violet-950/30 border-violet-200 dark:border-violet-500/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300">Low</span>
              {counts.low === 0 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <XCircle className="w-4 h-4 text-violet-500" />
              )}
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-neutral-900 dark:text-white">{counts.low}</span>
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">/ 0 required</span>
            </div>
          </div>
        </div>

        {/* Gate Status Verdict Bar */}
        {isClean ? (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                <strong>Quality Gate Passed:</strong> All findings resolved (0 Critical, 0 High, 0 Medium, 0 Low).
                {autoMergeEnabled
                  ? ' Automated merge will execute on the next sync event.'
                  : ' Auto-merge is currently toggled OFF.'}
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-rose-700 dark:text-rose-300">
              <Lock className="w-4 h-4 text-rose-500 shrink-0" />
              <span>
                <strong>Auto-Merge Blocked:</strong> {counts.total} unresolved finding(s) remain in this PR. Push fixes to reach 0 findings, or use Force Merge if authorized.
              </span>
            </div>
          </div>
        )}
      </Card>

      {/* Force Merge Confirmation Modal */}
      {showForceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/60 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white">Confirm Force Merge</h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">Manual quality gate override</p>
                </div>
              </div>
              <button
                onClick={() => setShowForceModal(false)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-4 space-y-2 text-xs text-amber-800 dark:text-amber-200">
                <p className="font-semibold text-amber-900 dark:text-amber-300">
                  ⚠️ Warning: Bypassing Automated Quality Gate
                </p>
                <p>
                  This pull request currently has{' '}
                  <strong>{counts.total} unresolved findings</strong>:
                </p>
                <ul className="list-disc pl-5 space-y-0.5">
                  {counts.critical > 0 && <li>{counts.critical} Critical security / bug risk(s)</li>}
                  {counts.high > 0 && <li>{counts.high} High severity issue(s)</li>}
                  {counts.medium > 0 && <li>{counts.medium} Medium maintainability issue(s)</li>}
                  {counts.low > 0 && <li>{counts.low} Low style / lint issue(s)</li>}
                </ul>
                <p className="pt-1 text-[11px] text-amber-700 dark:text-amber-300/80">
                  Force-merging will bypass this gate, merge into the base branch, and record your username in the audit log.
                </p>
              </div>

              {forceError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
                  {forceError}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block">
                  Override Reason / Audit Note (Optional):
                </label>
                <input
                  type="text"
                  value={forceReason}
                  onChange={(e) => setForceReason(e.target.value)}
                  placeholder="e.g. Emergency hotfix approved by lead"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-colors"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 px-6 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/40 flex items-center justify-end gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowForceModal(false)}
                disabled={forceMerging}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleForceMerge}
                disabled={forceMerging}
                className="bg-amber-600 hover:bg-amber-500 text-white border-amber-600"
                icon={<Zap className={`w-3.5 h-3.5 ${forceMerging ? 'animate-spin' : ''}`} />}
              >
                <span>{forceMerging ? 'Merging...' : 'Confirm Force Merge'}</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
