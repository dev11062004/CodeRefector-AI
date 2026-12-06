import { useEffect, useState } from 'react';
import { ArrowRight, GitCompareArrows } from 'lucide-react';
import { api } from '../services/api';
import { ReplayChange, ReplayObservation, ReviewReplayResult } from '../types';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { SeverityBadge } from './SeverityBadge';

type Pair = { before: number; after: number };
const categories = [
  { key: 'introduced', name: 'Newly reported', color: 'border-rose-500/40' },
  { key: 'absent', name: 'No longer reported', color: 'border-emerald-500/40' },
  { key: 'retained', name: 'Still reported', color: 'border-border' },
  { key: 'ambiguous', name: 'Ambiguous groups', color: 'border-amber-500/40' },
] as const;

function ObservationColumn({ label, items }: { label: string; items: ReplayObservation[] }) {
  return (
    <div className="min-w-0 space-y-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      {items.length ? (
        <ul className="space-y-1">
          {items.map((item, index) => (
            <li key={index} className="flex flex-wrap items-center gap-2">
              <span className="break-all font-mono text-xs">{item.file_path}:{item.line_number}</span>
              <SeverityBadge severity={item.severity} />
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-muted-foreground">No matching observation</p>}
    </div>
  );
}

function ChangeCard({ change }: { change: ReplayChange }) {
  const older = change.before[0];
  const newer = change.after[0];
  const observation = newer ?? older;
  return (
    <li className="rounded-xl border border-border p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded bg-muted px-2 py-1 text-xs font-mono">{observation.rule_id}</span>
        <p className="text-sm font-medium">{observation.message}</p>
      </div>
      {change.status === 'ambiguous' && (
        <p className="text-xs text-muted-foreground">Several observations share this rule, file, and message. Their locations are listed without pairing them.</p>
      )}
      {change.status === 'retained' && older.severity !== newer.severity && (
        <p className="text-xs text-muted-foreground">Severity changed from {older.severity} to {newer.severity}.</p>
      )}
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <ObservationColumn label="Baseline" items={change.before} />
        <ArrowRight className="hidden sm:block h-4 w-4 self-center text-muted-foreground" aria-hidden />
        <ObservationColumn label="Comparison" items={change.after} />
      </div>
    </li>
  );
}

export function ReviewReplay({ prId }: { prId?: number }) {
  const [result, setResult] = useState<ReviewReplayResult | null>(null);
  const [selected, setSelected] = useState<Pair | null>(null);
  const [applied, setApplied] = useState<Pair>();
  const [filter, setFilter] = useState<ReplayChange['status'] | 'all'>('all');
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    api.getReviewReplay(prId, applied, controller.signal).then((data) => {
      if (controller.signal.aborted) return;
      setResult(data);
      setSelected(data.comparison ? { before: data.comparison.before_id, after: data.comparison.after_id } : null);
    }).catch((err) => {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Could not load the review comparison.');
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [prId, applied, attempt]);

  const comparison = result?.comparison;
  const runs = result?.runs ?? [];
  const changes = (comparison?.changes ?? []).filter((change) => filter === 'all' || change.status === filter);
  const matchingRerun = runs.find((run) => run.id !== runs[0].id && run.commit_sha === runs[0].commit_sha);

  function apply(pair: Pair) {
    setFilter('all');
    setApplied(pair);
  }

  return (
    <Card elevation="default" className="p-5 sm:p-7 space-y-5">
      <div className="space-y-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><GitCompareArrows className="h-5 w-5" /> Review Replay</h2>
        <p className="max-w-prose text-sm text-muted-foreground">See how reported findings changed between two completed reviews.</p>
      </div>
      {loading && <p role="status" className="text-sm text-muted-foreground">Loading review comparison…</p>}
      {error && (
        <div className="space-y-2">
          <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
          <Button size="sm" onClick={() => setAttempt((value) => value + 1)}>Retry</Button>
        </div>
      )}
      {!loading && !error && !comparison && (
        <p className="text-sm text-muted-foreground">Complete two reviews on this pull request to compare their findings.</p>
      )}
      {selected && (
        <form onSubmit={(event) => {
          event.preventDefault();
          if (selected.before < selected.after) apply(selected);
        }} className="flex flex-wrap items-end gap-3">
          {(['before', 'after'] as const).map((side) => (
            <label key={side} className="grid min-w-0 gap-1 text-sm">
              <span>{side === 'before' ? 'Baseline review' : 'Comparison review'}</span>
              <select
                className="min-w-0 rounded-lg border border-border bg-background px-2 py-2 text-xs font-mono"
                value={selected[side]}
                disabled={loading}
                onChange={(event) => setSelected({ ...selected, [side]: Number(event.target.value) })}
              >
                {runs.map((run) => (
                  <option value={run.id} key={run.id}>#{run.id} · {run.commit_sha.slice(0, 7)}{run.completed_at ? ` · ${new Date(run.completed_at).toLocaleDateString()}` : ''}</option>
                ))}
              </select>
            </label>
          ))}
          <Button type="submit" size="sm" disabled={loading || selected.before >= selected.after}>Compare reviews</Button>
          {prId === undefined && matchingRerun && (
            <Button type="button" size="sm" variant="outline" disabled={loading} onClick={() => apply({ before: matchingRerun.id, after: runs[0].id })}>
              Compare same-commit reruns
            </Button>
          )}
          {selected.before >= selected.after && <p className="w-full text-xs text-muted-foreground">Choose an earlier review as the baseline.</p>}
        </form>
      )}
      {comparison && !loading && !error && (
        <>
          {comparison.same_commit && (
            <p className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-3 text-sm">
              Both reviews were recorded for the same commit. Compare the results for inconsistencies in review output.
            </p>
          )}
          {prId !== undefined && !comparison.is_current_head && (
            <p className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-3 text-sm">This comparison predates the current pull request head.</p>
          )}
          <div role="group" aria-label="Filter changes" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {categories.map((category) => (
              <button
                key={category.key}
                type="button"
                aria-pressed={filter === category.key}
                onClick={() => setFilter((current) => current === category.key ? 'all' : category.key)}
                className={`rounded-lg border p-3 text-left hover:bg-muted aria-pressed:bg-muted ${category.color}`}
              >
                <span className="block text-xl font-semibold">{comparison.changes.filter((item) => item.status === category.key).length}</span>
                <span className="text-xs">{category.name}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Matching uses the rule, file, and message. Disappearance alone leaves the fix unverified.</p>
          {changes.length ? (
            <div className="space-y-4">
              {categories.map((category) => {
                const items = changes.filter((change) => change.status === category.key);
                return items.length > 0 && (
                  <section key={category.key} className="space-y-2">
                    <h3 className="text-sm font-semibold">{category.name}</h3>
                    <ul className="space-y-2">{items.map((change, index) => <ChangeCard key={index} change={change} />)}</ul>
                  </section>
                );
              })}
            </div>
          ) : <p className="text-sm text-muted-foreground">No findings in this view.</p>}
        </>
      )}
    </Card>
  );
}
