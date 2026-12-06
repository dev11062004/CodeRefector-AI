import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { UserGitHubRepo } from '../types';
import { X, FolderGit2, Search, Check, Plus, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './ui/Button';

interface TrackRepoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const TrackRepoModal: React.FC<TrackRepoModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [repos, setRepos] = useState<UserGitHubRepo[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [manualInput, setManualInput] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [autoWebhook, setAutoWebhook] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadUserRepos();
    }
  }, [isOpen]);

  const loadUserRepos = async () => {
    try {
      setLoading(true);
      setListError(null);
      const data = await api.getUserGitHubRepos();
      setRepos(data);
    } catch (err) {
      setRepos([]);
      setListError(err instanceof Error ? err.message : 'Could not load your GitHub repositories.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const handleTrack = async (repoName: string) => {
    const trimmed = repoName.trim();
    if (!trimmed || !trimmed.includes('/')) {
      setError('Repository name must be in format "owner/repo" (e.g. facebook/react)');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      await api.trackRepository({
        full_name: trimmed,
        auto_install_webhook: autoWebhook,
      });
      onSuccess();
      onClose();
    } catch (e: any) {
      setError(e.message || 'Failed to track repository.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredRepos = repos.filter((r) =>
    r.full_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="track-repository-title" className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="p-5 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-50 dark:bg-neutral-950/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground">
              <FolderGit2 className="w-4 h-4" />
            </div>
            <div>
              <h3 id="track-repository-title" className="text-base font-bold text-neutral-900 dark:text-white">Track a Repository</h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Enable automated AST rule checking &amp; Groq AI reviews.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close repository picker"
            className="text-neutral-400 hover:text-neutral-900 dark:hover:text-white p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Manual Entry */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
              Enter GitHub Repository Name (owner/repo)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. vercel/next.js"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleTrack(manualInput);
                }}
                className="flex-1 bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 focus:ring-2 focus:ring-violet-500 rounded-xl px-3.5 py-2 text-xs font-mono text-neutral-900 dark:text-white placeholder-neutral-400 outline-none transition-colors"
              />
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleTrack(manualInput)}
                disabled={submitting || !manualInput.trim()}
                loading={submitting}
                icon={<Plus className="w-3.5 h-3.5" />}
              >
                Track
              </Button>
            </div>
          </div>

          {/* Auto Webhook Checkbox */}
          <div className="flex items-center gap-2.5 pt-1">
            <input
              type="checkbox"
              id="autoWebhook"
              checked={autoWebhook}
              onChange={(e) => setAutoWebhook(e.target.checked)}
              className="rounded border-neutral-300 dark:border-neutral-700 text-violet-600 focus:ring-violet-500 h-4 w-4"
            />
            <label htmlFor="autoWebhook" className="text-xs text-neutral-600 dark:text-neutral-300 select-none">
              Automatically install webhook on GitHub via API (requires repo admin token)
            </label>
          </div>

          {/* User GitHub Repos Catalog */}
          <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Or choose from your GitHub repositories
              </span>
              {loading && <RefreshCw className="w-3.5 h-3.5 text-violet-500 animate-spin" />}
            </div>

            {repos.length > 0 && (
              <div className="relative mb-3">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter your repositories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 focus:ring-2 focus:ring-violet-500 rounded-xl pl-9 pr-3.5 py-1.5 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 outline-none transition-colors"
                />
              </div>
            )}

            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {loading && repos.length === 0 ? (
                <div className="py-6 text-center text-xs text-neutral-500 dark:text-neutral-400">
                  Loading your GitHub repositories...
                </div>
              ) : listError ? (
                <div className="space-y-2 py-3 text-xs">
                  <p role="alert" className="text-rose-700 dark:text-rose-300">{listError}</p>
                  <Button size="sm" variant="secondary" onClick={loadUserRepos}>Retry loading repositories</Button>
                </div>
              ) : filteredRepos.length === 0 ? (
                <div className="py-6 text-center text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-50 dark:bg-neutral-950/60 rounded-xl border border-neutral-200 dark:border-neutral-800">
                  No repositories found. Ensure you are signed in with GitHub or enter the repo name manually above.
                </div>
              ) : (
                filteredRepos.map((repo) => (
                  <div
                    key={repo.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-950/70 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 transition-colors"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-mono font-semibold text-neutral-900 dark:text-neutral-200 truncate">
                          {repo.full_name}
                        </span>
                        {repo.private && (
                          <span className="text-[10px] bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 px-1.5 py-0.5 rounded border border-neutral-300 dark:border-neutral-700">
                            Private
                          </span>
                        )}
                      </div>
                      {repo.description && (
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                          {repo.description}
                        </p>
                      )}
                    </div>

                    {repo.is_tracked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-md flex-shrink-0">
                        <Check className="w-3 h-3" />
                        Tracked
                      </span>
                    ) : (
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => handleTrack(repo.full_name)}
                        disabled={submitting}
                        icon={<Plus className="w-3 h-3" />}
                      >
                        Track
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/50 flex justify-end">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
