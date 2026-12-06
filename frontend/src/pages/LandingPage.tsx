import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Check, Copy, Github, Sparkles } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ShimmerButton } from '../components/ui/ShimmerButton';
import { HeroVideoDialog } from '../components/ui/HeroVideoDialog';
import { Reveal } from '../components/ui/Reveal';
import { ToggleGroup, ToggleGroupItem } from '../components/ui/ToggleGroup';
import { SeverityBadge } from '../components/SeverityBadge';
import { LogoCarousel } from '../components/blocks/LogoCarousel';
import { FeatureSection } from '../components/blocks/FeatureSection';
import { ArchitectureSection } from '../components/blocks/ArchitectureSection';
import { RulesMarqueeSection } from '../components/blocks/RulesMarqueeSection';
import { DeploymentPlansSection } from '../components/blocks/DeploymentPlansSection';
import { FaqSection } from '../components/blocks/FaqSection';

export const LandingPage: React.FC = () => {
  const { loginWithGitHub, loginDemo, signInStatus } = useAuth();
  const [deckTab, setDeckTab] = useState<'review' | 'rules' | 'benchmarks' | 'mcp'>('review');
  const [copiedCode, setCopiedCode] = useState(false);

  const copyPatchCode = () => {
    navigator.clipboard?.writeText('event_data = json.loads(raw_payload)').catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const renderInteractiveDeckContent = (interactive: boolean) => (
    <div
      aria-hidden={!interactive}
      className={`bg-card text-card-foreground text-left p-5 sm:p-8 space-y-5 ${!interactive ? 'pointer-events-none select-none' : ''}`}
    >
      {/* Top Window Chrome + Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="outline" size="sm" className="font-mono">
              PR #42
            </Badge>
            <SeverityBadge severity="critical" size="sm" />
            <Badge variant="success" size="sm">
              AST + RAG Grounded
            </Badge>
          </div>
          <h3 className="text-lg sm:text-2xl font-bold tracking-tight text-foreground font-mono">
            code-refactor/webhook-handler
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Static AST inspection, inline patch synthesis &amp; runtime profiler finished in 14ms.
          </p>
        </div>

        <div className="bg-muted/60 border border-border rounded-xl px-4 py-3 text-left sm:text-right shrink-0">
          <div className="text-[11px] font-medium text-muted-foreground">Health Score</div>
          <div className="text-2xl font-bold text-foreground font-mono">
            77 <span className="text-xs font-normal text-muted-foreground">/ 100 (B)</span>
          </div>
          <div className="text-[10px] text-muted-foreground">Zero-Tolerance Gate Active</div>
        </div>
      </div>

      {/* Tabs (interactive in dialog) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup
          value={deckTab}
          onValueChange={(v) => interactive && setDeckTab(v as typeof deckTab)}
        >
          <ToggleGroupItem value="review">Live Diff Review</ToggleGroupItem>
          <ToggleGroupItem value="rules">AST Rules (13)</ToggleGroupItem>
          <ToggleGroupItem value="benchmarks">Benchmarks</ToggleGroupItem>
          <ToggleGroupItem value="mcp">MCP Specs</ToggleGroupItem>
        </ToggleGroup>

        {interactive && deckTab === 'review' && (
          <Button
            variant="outline"
            size="xs"
            onClick={copyPatchCode}
            icon={copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          >
            {copiedCode ? 'Copied Fix' : 'Copy Recommended Fix'}
          </Button>
        )}
      </div>

      {/* Panel Body */}
      {deckTab === 'review' && (
        <div className="rounded-xl border border-border bg-muted/40 font-mono text-xs overflow-x-auto p-4 space-y-1">
          <div className="text-muted-foreground whitespace-nowrap">22   def process_github_event(raw_payload: bytes):</div>
          <div className="text-muted-foreground whitespace-nowrap">23       # Decode JSON payload safely</div>
          <div className="bg-rose-500/10 text-rose-700 dark:text-rose-300 -mx-4 px-4 py-1.5 flex items-center justify-between gap-4 min-w-max border-l-2 border-rose-500">
            <span className="whitespace-nowrap">24 -     event_data = eval(raw_payload)</span>
            <span className="text-[10px] uppercase font-bold tracking-wider whitespace-nowrap">SEC001 • RCE Risk</span>
          </div>
          <div className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 -mx-4 px-4 py-1.5 flex items-center justify-between gap-4 min-w-max border-l-2 border-emerald-500">
            <span className="whitespace-nowrap">25 +     event_data = json.loads(raw_payload)</span>
            <span className="text-[10px] uppercase font-bold tracking-wider whitespace-nowrap">Safe JSON Decode</span>
          </div>
          <div className="text-muted-foreground whitespace-nowrap">26       return event_data</div>
        </div>
      )}

      {deckTab === 'rules' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { id: 'SEC001–SEC004', title: 'Security Rules', desc: 'eval/exec RCE, hardcoded secrets, SQL injection, unsafe pickle/YAML.' },
            { id: 'BUG001–BUG004', title: 'Bug Risk Rules', desc: 'Bare except clauses, mutable default args, == None checks, generic raises.' },
            { id: 'JS_SEC + PERF', title: 'JS/TS & Complexity', desc: 'Babel AST XSS sinks (innerHTML, document.write) & cyclomatic complexity.' },
          ].map((r) => (
            <div key={r.id} className="p-4 rounded-xl bg-muted/40 border border-border">
              <span className="font-mono text-[11px] font-bold text-foreground">{r.id}</span>
              <h4 className="text-sm font-semibold text-foreground mt-1">{r.title}</h4>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{r.desc}</p>
            </div>
          ))}
        </div>
      )}

      {deckTab === 'benchmarks' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'AST Latency', val: '0.42 ms', sub: '-4.8% vs base' },
            { label: 'HMAC Digest', val: '0.18 ms', sub: 'SHA-256 verify' },
            { label: 'Peak Memory', val: '0.10 MiB', sub: 'Sample Python allocations' },
            { label: 'Gate Status', val: 'Stable', sub: '< 10% threshold' },
          ].map((b) => (
            <div key={b.label} className="p-4 rounded-xl bg-muted/40 border border-border">
              <div className="text-[11px] text-muted-foreground">{b.label}</div>
              <div className="text-lg font-bold text-foreground font-mono mt-1">{b.val}</div>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">{b.sub}</div>
            </div>
          ))}
        </div>
      )}

      {deckTab === 'mcp' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-4 rounded-xl bg-muted/40 border border-border">
            <div className="font-semibold text-foreground mb-1">7 Executable Tools</div>
            <p className="text-muted-foreground font-mono">
              analyze_code_snippet, run_review_on_diff, query_rag_knowledge, explain_rule, get_repo_health
            </p>
          </div>
          <div className="p-4 rounded-xl bg-muted/40 border border-border">
            <div className="font-semibold text-foreground mb-1">5 URI Resources</div>
            <p className="text-muted-foreground font-mono">
              coderefactor://rules, coderefactor://repos, coderefactor://prs/&#123;pr_id&#125;
            </p>
          </div>
          <div className="p-4 rounded-xl bg-muted/40 border border-border">
            <div className="font-semibold text-foreground mb-1">Dual Transport</div>
            <p className="text-muted-foreground font-mono">stdio &amp; SSE (/mcp/sse)</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-32 sm:pt-40">
        {/* 1. HERO SECTION matching chatdeck-v1.0.0naked Hero.tsx */}
        <section>
          <Reveal className="flex items-center justify-center">
            <Badge className="h-auto text-sm font-medium px-4 py-2 rounded-full" variant="outline">
              AST Static Rules + RAG + Groq Cloud AI
            </Badge>
          </Reveal>

          <Reveal delay={100} className="text-center mt-8">
            <h1 className="text-4xl font-bold tracking-tight text-neutral-900 dark:text-white sm:text-6xl max-w-4xl mx-auto">
              Automated AI Code Reviews for GitHub PRs.
            </h1>
            <p className="mt-6 text-base sm:text-lg leading-8 text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto">
              Review pull requests, catch risks with deterministic AST inspection, compare Python parsing costs across commits, and get inline suggestions.
            </p>
          </Reveal>

          <Reveal delay={200} className="my-6 mb-12 flex flex-wrap items-center justify-center gap-4">
            <ShimmerButton onClick={loginDemo} disabled={!!signInStatus} className="text-sm font-medium h-11 px-6">
              <Sparkles className="w-4 h-4" />
              <span>Try Instant Demo</span>
            </ShimmerButton>

            <Button
              variant="outline"
              size="lg"
              onClick={loginWithGitHub}
              disabled={!!signInStatus}
              className="rounded-full h-11 px-5 text-sm font-medium"
              icon={<Github className="w-4 h-4" />}
            >
              Sign in with GitHub
            </Button>
            <Link to="/review-replay" className="rounded-full px-3 py-2 text-sm font-medium underline underline-offset-4 hover:text-muted-foreground">
              Try Review Replay
            </Link>
          </Reveal>

          <Reveal delay={300} variant="scale" className="relative">
            <HeroVideoDialog
              playLabel="Inspect interactive CodeRefactor PR deck"
              previewContent={renderInteractiveDeckContent(false)}
              modalContent={renderInteractiveDeckContent(true)}
            />
          </Reveal>
        </section>

        {/* 2. LOGO CAROUSEL */}
        <LogoCarousel />

        {/* 3. FEATURES SECTION */}
        <FeatureSection />

        {/* 4. ARCHITECTURE / CORE ENGINES SECTION (TeamSection 4-card pattern) */}
        <ArchitectureSection />

        {/* 5. RULES MARQUEE SECTION (TestimonialSection dual marquee pattern) */}
        <RulesMarqueeSection />

        {/* 6. DEPLOYMENT PLANS SECTION (PricingSection pattern) */}
        <DeploymentPlansSection />

        {/* 7. FAQ SECTION */}
        <FaqSection />
      </div>
    </div>
  );
};
