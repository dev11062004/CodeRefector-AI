import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { Repository, GlobalAnalyticsOverview, RepoTrendData, BenchmarkTrendsData } from '../types';
import {
  FolderGit2,
  ArrowRight,
  ShieldAlert,
  RefreshCw,
  Plus,
  GitBranch,
  Clock,
  Activity,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { TrackRepoModal } from '../components/TrackRepoModal';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { StatChip } from '../components/ui/StatChip';
import { Skeleton } from '../components/ui/Skeleton';
import { HealthScoreGauge } from '../components/analytics/HealthScoreGauge';
import { TrendLineChart } from '../components/analytics/TrendLineChart';
import { CategoryDistribution } from '../components/analytics/CategoryDistribution';
import { BenchmarkTrendsChart } from '../components/benchmarks/BenchmarkTrendsChart';

export const RepoListPage: React.FC = () => {
  const { user, loginWithGitHub } = useAuth();
  const [repos, setRepos] = useState<Repository[]>([]);
  const [activeTab, setActiveTab] = useState<'repositories' | 'analytics'>('repositories');
  const [overview, setOverview] = useState<GlobalAnalyticsOverview | null>(null);
  const [selectedRepoId, setSelectedRepoId] = useState<number | null>(null);
  const [repoTrend, setRepoTrend] = useState<RepoTrendData | null>(null);
  const [benchTrends, setBenchTrends] = useState<BenchmarkTrendsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trackModalOpen, setTrackModalOpen] = useState(false);

  const loadRepos = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getRepositories();
      setRepos(data);
      if (data.length > 0 && selectedRepoId === null) {
        setSelectedRepoId(data[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch repositories.');
    } finally {
      setLoading(false);
    }
  };

  const loadAnalytics = async () => {
    try {
      setAnalyticsLoading(true);
      const globalData = await api.getGlobalAnalytics();
      setOverview(globalData);

      if (selectedRepoId) {
        const [trendData, benchData] = await Promise.all([
          api.getRepoTrends(selectedRepoId).catch(() => null),
          api.getRepoBenchmarkTrends(selectedRepoId).catch(() => null),
        ]);
        setRepoTrend(trendData);
        setBenchTrends(benchData);
      }
    } catch {
      // no-op
    } finally {
      setAnalyticsLoading(false);
    }
  };

  useEffect(() => {
    loadRepos();

    const handleReload = () => loadRepos();
    window.addEventListener('reload-repos', handleReload);
    return () => window.removeEventListener('reload-repos', handleReload);
  }, []);

  useEffect(() => {
    if (activeTab === 'analytics') {
      loadAnalytics();
    }
  }, [activeTab, selectedRepoId]);

  const handleOpenTrackModal = () => {
    if (!user) {
      loginWithGitHub();
      return;
    }
    setTrackModalOpen(true);
  };

  const totalOpenPRs = repos.reduce((sum, r) => sum + (r.open_prs || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-12 space-y-8">
      {/* ChatDeck Signature Gradient Hero Ribbon */}
      <div className="bg-gradient-to-r from-violet-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-500/20 via-transparent to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/15 text-white border border-white/25 font-medium backdrop-blur-sm">
                {repos.length} Repositories
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-200 border border-emerald-500/40 font-medium">
                {totalOpenPRs} Open PRs
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              CodeRefactor Dashboard
            </h1>
            <p className="text-sm text-violet-200 mt-1 max-w-xl">
              Automated AST static analysis, RAG-grounded Groq reviews, and sandboxed performance telemetry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="hero"
              size="sm"
              onClick={handleOpenTrackModal}
              className="rounded-xl"
              icon={<Plus className="w-3.5 h-3.5" />}
            >
              Track Repository
            </Button>

            <Button
              variant="hero-outline"
              size="sm"
              onClick={() => {
                loadRepos();
                if (activeTab === 'analytics') loadAnalytics();
              }}
              disabled={loading || analyticsLoading}
              className="rounded-xl"
              icon={<RefreshCw className={`w-3.5 h-3.5 ${loading || analyticsLoading ? 'animate-spin' : ''}`} />}
            >
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Main Tab Switcher (ChatDeck Pill Switcher) */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="inline-flex items-center gap-1.5 p-1 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveTab('repositories')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'repositories'
                ? 'bg-white dark:bg-neutral-800 text-violet-600 dark:text-violet-400 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
          >
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>Tracked Repositories ({repos.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'analytics'
                ? 'bg-white dark:bg-neutral-800 text-violet-600 dark:text-violet-400 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Quality Trends &amp; Benchmark Analytics</span>
          </button>
        </div>
      </div>

      {activeTab === 'analytics' ? (
        <div className="space-y-8">
          {analyticsLoading && !overview ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Skeleton variant="card" className="h-64" />
              <Skeleton variant="card" className="h-64" />
            </div>
          ) : (
            <>
              {repos.length > 0 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm">
                  <div className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300 font-medium">
                    <FolderGit2 className="w-4 h-4 text-violet-500" />
                    <span>Select Repository for Deep Dive Trends:</span>
                  </div>
                  <select
                    value={selectedRepoId || ''}
                    onChange={(e) => setSelectedRepoId(Number(e.target.value))}
                    className="w-full sm:w-auto bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-200 text-xs rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-violet-500 outline-none"
                  >
                    {repos.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.full_name} ({r.total_prs} PRs)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {repoTrend ? (
                  <HealthScoreGauge
                    health={repoTrend.health_score}
                    title={`${repoTrend.repo_name} Health Score`}
                    subtitle={`Calculated across ${repoTrend.total_prs} analyzed pull requests`}
                  />
                ) : overview ? (
                  <HealthScoreGauge
                    health={overview.health_score}
                    title="Platform Health Score"
                    subtitle={`Aggregate score across all ${overview.total_repositories} connected repositories`}
                  />
                ) : null}

                {repoTrend ? (
                  <CategoryDistribution
                    categories={repoTrend.category_totals}
                    totalFindings={repoTrend.total_findings}
                  />
                ) : overview ? (
                  <CategoryDistribution
                    categories={overview.category_breakdown}
                    totalFindings={overview.total_findings}
                  />
                ) : null}
              </div>

              {repoTrend && repoTrend.trends.length > 0 && (
                <TrendLineChart trends={repoTrend.trends} repoName={repoTrend.repo_name} />
              )}

              {benchTrends && benchTrends.benchmark_trends.length > 0 && (
                <BenchmarkTrendsChart
                  trends={benchTrends.benchmark_trends}
                  repoName={benchTrends.repo_name}
                />
              )}
            </>
          )}
        </div>
      ) : (
        <div>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <Skeleton variant="circle" className="w-10 h-10" />
                    <Skeleton variant="text" width="60px" />
                  </div>
                  <Skeleton variant="text" width="70%" />
                  <Skeleton variant="text" width="40%" />
                  <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 flex justify-between">
                    <Skeleton variant="text" width="80px" />
                    <Skeleton variant="text" width="40px" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="my-8 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-700 dark:text-rose-300 text-sm flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 flex-shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          ) : repos.length === 0 ? (
            <Card elevation="default" className="my-12 p-8 sm:p-12 text-center max-w-2xl mx-auto border-dashed">
              <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/25 flex items-center justify-center mx-auto mb-4 text-violet-600 dark:text-violet-400">
                <FolderGit2 className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white">No repositories connected yet</h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-2 mb-6 max-w-md mx-auto leading-relaxed">
                Connect your GitHub repositories to start receiving automated AST vulnerability detection, sandboxed performance benchmarks, and instant AI review comments.
              </p>
              <Button
                variant="primary"
                size="md"
                onClick={handleOpenTrackModal}
                icon={<Plus className="w-4 h-4" />}
              >
                Track Your First Repository
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {repos.map((repo) => (
                <Link key={repo.id} to={`/repos/${repo.id}/pulls`} className="group block">
                  <Card
                    elevation="default"
                    interactive
                    glow="violet"
                    className="p-6 h-full flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div className="w-11 h-11 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-105 transition-transform">
                          <FolderGit2 className="w-5 h-5" />
                        </div>

                        <Badge variant="neutral" size="sm" className="font-mono">
                          <GitBranch className="w-3 h-3" />
                          {repo.default_branch || 'main'}
                        </Badge>
                      </div>

                      <h2 className="text-base font-bold text-neutral-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors truncate">
                        {repo.full_name}
                      </h2>

                      <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 mt-2">
                        <span className="font-mono text-[11px]">#{repo.id}</span>
                        {repo.latest_activity && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1 text-[11px]">
                              <Clock className="w-3 h-3" />
                              {new Date(repo.latest_activity).toLocaleDateString()}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="pt-5 mt-6 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <StatChip
                          label="Open"
                          value={repo.open_prs}
                          variant={repo.open_prs > 0 ? 'success' : 'neutral'}
                        />
                        <StatChip label="Total" value={repo.total_prs} variant="neutral" />
                      </div>

                      <div className="w-7 h-7 rounded-lg bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-500 dark:text-neutral-400 group-hover:text-violet-600 dark:group-hover:text-violet-400 group-hover:translate-x-0.5 transition-all">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      <TrackRepoModal
        isOpen={trackModalOpen}
        onClose={() => setTrackModalOpen(false)}
        onSuccess={loadRepos}
      />
    </div>
  );
};
