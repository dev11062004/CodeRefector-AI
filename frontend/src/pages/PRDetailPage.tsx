import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { PullRequestDetail, BenchmarkRun } from '../types';
import { PRStatusBadge } from '../components/PRStatusBadge';
import { FindingCard } from '../components/FindingCard';
import { AutoMergeGateCard } from '../components/AutoMergeGateCard';
import { PRAttachments } from '../components/PRAttachments';
import { ReviewReplay } from '../components/ReviewReplay';
import { BenchmarkComparisonCard } from '../components/benchmarks/BenchmarkComparisonCard';
import {
  ArrowLeft,
  Sparkles,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  AlertOctagon,
  GitCommit,
  User as UserIcon,
  ShieldAlert,
  Gauge,
  GitCompareArrows,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { ToggleGroup, ToggleGroupItem } from '../components/ui/ToggleGroup';

export const PRDetailPage: React.FC = () => {
  const { prId } = useParams<{ prId: string }>();
  const id = Number(prId);

  const [pr, setPr] = useState<PullRequestDetail | null>(null);
  const [benchmark, setBenchmark] = useState<BenchmarkRun | null>(null);
  const [loading, setLoading] = useState(true);
  const [reRunning, setReRunning] = useState(false);
  const [reviewRequestedAfter, setReviewRequestedAfter] = useState<number | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'findings' | 'benchmarks' | 'replay'>('findings');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [prData, benchData] = await Promise.all([
        api.getPullRequest(id),
        api.getPRBenchmarks(id).catch(() => null),
      ]);
      setPr(prData);
      setBenchmark(benchData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch pull request details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  useEffect(() => {
    const reviewing = pr?.latest_review?.status === 'in_progress';
    if (pr?.id !== id || (!reviewing && reviewRequestedAfter === null)) return;
    let canceled = false;
    let timeout: ReturnType<typeof setTimeout>;
    const checkReview = async () => {
      try {
        const data = await api.getPullRequest(id);
        if (canceled) return;
        setPr(data);
        const run = data.latest_review;
        if (run && run.id > (reviewRequestedAfter ?? 0) && ['completed', 'failed'].includes(run.status)) {
          setReviewRequestedAfter(null);
          setReRunning(false);
          return;
        }
      } catch {
        if (canceled) return;
      }
      if (!canceled) timeout = setTimeout(checkReview, 2000);
    };
    timeout = setTimeout(checkReview, 1000);
    const limit = setTimeout(() => {
      canceled = true;
      clearTimeout(timeout);
      setReviewRequestedAfter(null);
      setReRunning(false);
      setReviewError('The review is still pending. Reload to check for the latest result.');
    }, 120_000);

    return () => {
      canceled = true;
      clearTimeout(timeout);
      clearTimeout(limit);
    };
  }, [id, pr?.id, pr?.latest_review?.status === 'in_progress', reviewRequestedAfter]);

  const handleReReview = async () => {
    setReviewError(null);
    try {
      setReRunning(true);
      await api.triggerReReview(id);
      setReviewRequestedAfter(pr?.latest_review?.id ?? 0);
    } catch (err: any) {
      setReviewError(err.message || 'Could not start a new review.');
      setReRunning(false);
    }
  };

  if (loading && !pr) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-12 space-y-6">
        <Skeleton variant="text" width="200px" />
        <Card elevation="default" className="p-8 space-y-4">
          <Skeleton variant="text" width="50%" />
          <Skeleton variant="text" width="30%" />
        </Card>
        <Card elevation="default" className="p-8 space-y-4">
          <Skeleton variant="text" width="100%" />
          <Skeleton variant="text" width="90%" />
        </Card>
      </div>
    );
  }

  if (error || !pr) {
    return (
      <div className="max-w-4xl mx-auto px-4 pt-32 pb-16 text-center">
        <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center mx-auto mb-3 text-rose-500">
          <AlertOctagon className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-foreground">Unable to load pull request</h2>
        <p className="text-sm text-muted-foreground mt-1">{error || 'PR not found'}</p>
        <Link to="/" className="mt-4 inline-block text-xs text-foreground font-medium underline">
          Return to Repositories
        </Link>
      </div>
    );
  }

  const findings = pr.findings || [];
  const filteredFindings = findings.filter((f) => {
    if (filterSeverity === 'all') return true;
    return f.severity.toLowerCase() === filterSeverity;
  });

  const criticalCount = findings.filter((f) => f.severity === 'critical').length;
  const highCount = findings.filter((f) => f.severity === 'high').length;
  const mediumCount = findings.filter((f) => f.severity === 'medium').length;
  const lowCount = findings.filter((f) => f.severity === 'low').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-12">
      {/* Back Link */}
      <Link
        to={`/repos/${pr.repo_id}/pulls`}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to {pr.repo_name} Pull Requests</span>
      </Link>

      {/* PR Header Card */}
      <Card elevation="default" className="p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap mb-2">
              <span className="font-mono text-sm font-bold text-muted-foreground">#{pr.pr_number}</span>
              <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight break-words">
                {pr.title || 'Untitled Pull Request'}
              </h1>
              <PRStatusBadge status={pr.latest_review?.status || pr.status} />
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap mt-3">
              <span className="flex items-center gap-1">
                <UserIcon className="w-3.5 h-3.5" />
                <span>
                  Author: <span className="text-foreground font-semibold">@{pr.author}</span>
                </span>
              </span>
              <span>•</span>
              <span>
                Repo: <span className="text-foreground font-medium">{pr.repo_name}</span>
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 font-mono bg-secondary px-2 py-0.5 rounded-md text-foreground border border-border">
                <GitCommit className="w-3 h-3" />
                Commit {pr.head_sha.substring(0, 8)}
              </span>
              {pr.html_url && (
                <>
                  <span>•</span>
                  <a
                    href={pr.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-foreground hover:underline inline-flex items-center gap-1 transition-colors font-medium"
                  >
                    <span>View on GitHub</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </>
              )}
            </div>
          </div>

          {pr.is_demo ? <Badge variant="secondary" size="sm">Sample pull request</Badge> : (
          <div className="flex items-center gap-3 self-start lg:self-auto">
            <Button
              variant="primary"
              size="md"
              onClick={handleReReview}
              loading={reRunning || pr.latest_review?.status === 'in_progress'}
              className="rounded-full px-5"
              icon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              {reRunning || pr.latest_review?.status === 'in_progress' ? 'Reviewing...' : 'Re-Run Review'}
            </Button>
          </div>
          )}
        </div>
        {reviewError && <p role="alert" className="mt-3 text-sm text-rose-600 dark:text-rose-400">{reviewError}</p>}
      </Card>

      {pr.can_manage_attachments && (
        <div className="mt-6"><PRAttachments key={pr.id} prId={pr.id} /></div>
      )}

      {/* Auto-Merge Quality Gate & Force Merge */}
      <div className="mt-6">
        <AutoMergeGateCard
          key={pr.id}
          prId={pr.id}
          readOnly={pr.is_demo}
          initialGateStatus={pr.auto_merge_gate}
          status={pr.status}
          mergedAt={pr.merged_at}
          mergedBy={pr.merged_by}
          mergeCommitSha={pr.merge_commit_sha}
          onMergedSuccess={() => loadData()}
        />
      </div>

      {/* Main Pill Navigation (ChatDeck ToggleGroup) */}
      <div className="mt-8">
        <ToggleGroup
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as typeof activeTab)}
        >
          <ToggleGroupItem value="findings">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Code Review &amp; Findings ({findings.length})</span>
          </ToggleGroupItem>

          <ToggleGroupItem value="benchmarks">
            <Gauge className="w-3.5 h-3.5" />
            <span>Sandboxed Benchmarks &amp; Memory</span>
            {benchmark && benchmark.regression_detected && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            )}
          </ToggleGroupItem>
          {pr.can_compare_reviews && (
            <ToggleGroupItem value="replay">
              <GitCompareArrows className="w-3.5 h-3.5" />
              <span>Review Replay</span>
            </ToggleGroupItem>
          )}
        </ToggleGroup>
      </div>

      {activeTab === 'replay' && pr.can_compare_reviews ? (
        <div className="mt-6"><ReviewReplay key={pr.id} prId={pr.id} /></div>
      ) : activeTab === 'benchmarks' ? (
        <div className="mt-6">
          <BenchmarkComparisonCard
            key={pr.id}
            prId={pr.id}
            readOnly={pr.is_demo}
            initialBenchmark={benchmark}
            onBenchmarkUpdated={(updated) => setBenchmark(updated)}
          />
        </div>
      ) : (
        <>
          {/* AI Executive Summary Card */}
          {pr.latest_review?.ai_summary ? (
            <Card elevation="default" className="mt-6 bg-muted/30 p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-border flex-wrap">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-foreground">AI Executive Summary</h2>
                    <span className="text-[11px] text-muted-foreground font-mono">
                      Synthesized from static AST findings &amp; Groq AI analysis
                    </span>
                  </div>
                </div>

                <span className="text-[11px] font-mono text-muted-foreground">
                  Completed{' '}
                  {pr.latest_review.completed_at
                    ? new Date(pr.latest_review.completed_at).toLocaleTimeString()
                    : ''}
                </span>
              </div>

              <div className="text-sm text-foreground leading-relaxed space-y-2 whitespace-pre-line font-sans">
                {pr.latest_review.ai_summary}
              </div>
            </Card>
          ) : pr.latest_review?.status === 'in_progress' ? (
            <div className="mt-6 p-6 rounded-xl bg-muted border border-border flex items-center gap-3 text-foreground text-sm animate-pulse">
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>Static AST analysis and Groq AI review currently in progress for this commit...</span>
            </div>
          ) : pr.latest_review?.status === 'failed' ? (
            <div className="mt-6 p-6 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-sm">
              <div className="flex items-center gap-2 font-bold mb-1 text-rose-600 dark:text-rose-400">
                <AlertOctagon className="w-5 h-5" />
                <span>Review Run Failed</span>
              </div>
              <p className="text-xs font-mono bg-card p-3 rounded-lg border border-rose-500/25 text-rose-700 dark:text-rose-200 mt-2 overflow-x-auto whitespace-pre-wrap">
                {pr.latest_review.error_message || 'Review execution failed.'}
              </p>
            </div>
          ) : null}

          {/* Findings Section */}
          <div className="mt-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-lg font-bold text-foreground">Review Findings</h2>
                  <Badge variant="outline" size="sm">
                    {findings.length}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Static AST rules &amp; security smell detections mapped to source code lines.
                </p>
              </div>

              {/* Severity Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                <button
                  type="button"
                  onClick={() => setFilterSeverity('all')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    filterSeverity === 'all'
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'bg-secondary text-muted-foreground hover:text-foreground'
                  }`}
                >
                  All ({findings.length})
                </button>

                <button
                  type="button"
                  onClick={() => setFilterSeverity('critical')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    filterSeverity === 'critical'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-secondary text-muted-foreground hover:text-rose-600 dark:hover:text-rose-400'
                  }`}
                >
                  Crit ({criticalCount})
                </button>

                <button
                  type="button"
                  onClick={() => setFilterSeverity('high')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    filterSeverity === 'high'
                      ? 'bg-amber-500 text-white shadow-sm'
                      : 'bg-secondary text-muted-foreground hover:text-amber-600 dark:hover:text-amber-400'
                  }`}
                >
                  High ({highCount})
                </button>

                <button
                  type="button"
                  onClick={() => setFilterSeverity('medium')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    filterSeverity === 'medium'
                      ? 'bg-yellow-500 text-neutral-950 font-bold shadow-sm'
                      : 'bg-secondary text-muted-foreground hover:text-yellow-600 dark:hover:text-yellow-300'
                  }`}
                >
                  Med ({mediumCount})
                </button>

                <button
                  type="button"
                  onClick={() => setFilterSeverity('low')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    filterSeverity === 'low'
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'bg-secondary text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Low ({lowCount})
                </button>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {filteredFindings.length === 0 ? (
                <Card elevation="default" className="py-12 text-center border-dashed">
                  <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                  <h4 className="text-sm font-bold text-foreground">No findings in this category</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {filterSeverity === 'all'
                      ? 'Great job! No code smells or security flaws detected in this PR.'
                      : `No ${filterSeverity} issues identified in this pull request.`}
                  </p>
                </Card>
              ) : (
                filteredFindings.map((finding) => <FindingCard key={finding.id} finding={finding} />)
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
