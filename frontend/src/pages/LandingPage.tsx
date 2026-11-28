import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Zap,
  Github,
  CheckCircle2,
  Code2,
  Sparkles,
  Lock,
  Copy,
  Check,
  Cpu,
  ShieldAlert,
  ArrowRight,
  BrainCircuit,
  Gauge,
  GitMerge,
  Terminal,
  Plus,
  HelpCircle,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ShimmerButton } from '../components/ui/ShimmerButton';
import { SeverityBadge } from '../components/SeverityBadge';

export const LandingPage: React.FC = () => {
  const { loginWithGitHub, loginDemo } = useAuth();
  const [copiedCode, setCopiedCode] = useState(false);
  const [deckSubView, setDeckSubView] = useState<'review' | 'rules' | 'benchmarks' | 'mcp'>('review');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const copyPatchCode = () => {
    navigator.clipboard?.writeText(`event_data = json.loads(raw_payload)`).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const features = [
    {
      title: 'Deterministic AST Rules',
      description:
        'Detects SQL injection, dynamic eval/exec, hardcoded credentials, and JS/TS XSS sinks using Python AST and @babel/parser.',
      icon: <Code2 className="w-6 h-6 text-violet-500" />,
      badge: 'AST Engine',
    },
    {
      title: 'Groq Cloud AI Reviews',
      description:
        'High-speed LLM inference generates executive risk summaries and exact line-level code patches grounded in project context.',
      icon: <Zap className="w-6 h-6 text-indigo-500" />,
      badge: 'Groq AI',
    },
    {
      title: 'RAG Knowledge Memory',
      description:
        'Vector embeddings index authoritative rule standards and past accepted PR fixes to eliminate noisy false positives.',
      icon: <BrainCircuit className="w-6 h-6 text-purple-500" />,
      badge: 'Vector RAG',
    },
    {
      title: 'Sandboxed Benchmarks',
      description:
        'Measures base vs. PR execution latency (ms) and peak RSS memory (MB) to catch performance regressions pre-merge.',
      icon: <Gauge className="w-6 h-6 text-amber-500" />,
      badge: 'Profiler',
    },
    {
      title: 'Zero-Tolerance Auto-Merge',
      description:
        'Enforces a strict 0-defect quality gate across Critical, High, Medium, and Low findings with audited override controls.',
      icon: <GitMerge className="w-6 h-6 text-emerald-500" />,
      badge: 'Quality Gate',
    },
    {
      title: 'Model Context Protocol (MCP)',
      description:
        'Exposes 7 tools, 5 resources, and 3 prompts over stdio and SSE so Claude Desktop, Cursor, and IDEs can audit live code.',
      icon: <Cpu className="w-6 h-6 text-blue-500" />,
      badge: 'MCP v2',
    },
  ];

  const steps = [
    {
      num: '01',
      icon: <Terminal className="w-5 h-5 text-indigo-500" />,
      title: 'Connect Repository',
      desc: 'Sign in with GitHub or Demo Access and select your repository to enable webhook and sync tracking.',
    },
    {
      num: '02',
      icon: <ShieldAlert className="w-5 h-5 text-violet-500" />,
      title: 'Run AST + RAG Inspection',
      desc: 'Python AST & @babel/parser scan changed files while RAG retrieves matching rule guidelines and precedents.',
    },
    {
      num: '03',
      icon: <Zap className="w-5 h-5 text-emerald-500" />,
      title: 'AI Patch & Benchmark',
      desc: 'Groq AI synthesizes concrete inline fixes alongside sandboxed runtime latency and memory telemetry.',
    },
    {
      num: '04',
      icon: <GitMerge className="w-5 h-5 text-amber-500" />,
      title: 'Verify Gate & Merge',
      desc: 'SHA-256 deduplication prevents comment spam while the zero-tolerance gate approves clean pull requests.',
    },
  ];

  const faqs = [
    {
      icon: Sparkles,
      title: 'What is CodeRefactor AI?',
      content:
        'CodeRefactor AI is an automated PR review, static analysis, RAG knowledge retrieval, and runtime performance benchmarking platform built for modern engineering teams.',
    },
    {
      icon: Code2,
      title: 'How does it prevent false positives and duplicate PR comments?',
      content:
        'Deterministic AST analyzers (Python ast and Node.js @babel/parser) validate syntax trees directly, while SHA-256 fingerprinting ensures identical review comments are never posted twice on PR updates.',
    },
    {
      icon: Cpu,
      title: 'How does Model Context Protocol (MCP) integration work?',
      content:
        'The backend mounts an MCP server over both local stdio and remote SSE (/mcp/sse), exposing 7 executable analysis tools, 5 read-only URIs, and 3 review prompts for Claude Desktop, Cursor, and Antigravity IDE.',
    },
    {
      icon: Lock,
      title: 'Can I test the full platform without GitHub OAuth?',
      content:
        'Yes. Click "Try Instant Demo" to explore pre-seeded repositories, pull requests, findings, analytics charts, RAG semantic search, and the interactive MCP Playground immediately.',
    },
  ];

  return (
    <div className="bg-neutral-50/50 dark:bg-black text-neutral-900 dark:text-neutral-100 transition-colors">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-32 sm:pt-36">
        {/* 1. HERO SECTION */}
        <section className="relative text-center">
          <div className="flex items-center justify-center">
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium px-4 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-violet-500" />
              AST Static Rules + RAG + Groq Cloud AI
            </span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white sm:text-6xl max-w-4xl mx-auto leading-[1.15]">
            Ship cleaner code with{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-500">
              automated AI reviews
            </span>
            .
          </h1>

          <p className="mt-5 text-base sm:text-lg leading-relaxed text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
            Intercept GitHub Pull Requests, catch critical vulnerabilities with deterministic AST inspection, benchmark runtime latency, and get inline patches in seconds.
          </p>

          {/* Hero Actions */}
          <div className="my-8 flex flex-wrap items-center justify-center gap-3">
            <ShimmerButton onClick={loginWithGitHub} className="text-sm font-semibold h-11 px-6">
              <Github className="w-4 h-4" />
              <span>Start with GitHub Free</span>
            </ShimmerButton>
            <Button
              variant="outline"
              size="lg"
              onClick={loginDemo}
              className="rounded-full h-11 px-5 text-sm font-medium"
              icon={<Sparkles className="w-4 h-4 text-violet-500" />}
            >
              Try Instant Demo
            </Button>
            <a
              href="#architecture"
              className="inline-flex items-center justify-center rounded-full h-11 px-5 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              How It Works <ArrowRight className="w-4 h-4 ml-1.5" />
            </a>
          </div>

          {/* 2. INTERACTIVE CODEREFACTOR DECK SHOWCASE (WeekendWizDeck pattern) */}
          <div id="deck" className="scroll-mt-24 mt-10 mb-16 text-left space-y-6">
            {/* Signature Violet-Indigo-Slate Gradient Overview Ribbon */}
            <div className="bg-gradient-to-r from-violet-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-500/20 via-transparent to-transparent pointer-events-none" />

              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 mb-2">
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/20 text-white border border-white/30 font-medium backdrop-blur-sm">
                      PR #42
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-500/30 text-rose-200 border border-rose-500/40 font-medium">
                      CRITICAL RISK • SEC001
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/30 text-emerald-200 border border-emerald-500/40 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      AST + RAG Grounded
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    acme-corp/payment-service
                  </h2>
                  <p className="text-sm text-violet-200 mt-1 max-w-xl">
                    Refactor webhook signature and payload loader — analyzed in 14ms with zero duplicate comments.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="bg-black/30 backdrop-blur-md rounded-xl p-3.5 border border-white/10 text-right">
                    <div className="text-[11px] text-violet-300 font-medium">Health Score</div>
                    <div className="text-2xl font-bold text-white tracking-tight">
                      77 <span className="text-xs font-normal text-violet-300">/ 100 (B)</span>
                    </div>
                    <div className="text-[10px] text-violet-400">Zero-Tolerance Gate Active</div>
                  </div>
                </div>
              </div>

              {/* White-pill Sub-View Switcher */}
              <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2 relative z-10">
                {[
                  { id: 'review', label: 'Live Diff Review', icon: Code2 },
                  { id: 'rules', label: 'AST Rules (13)', icon: ShieldAlert },
                  { id: 'benchmarks', label: 'Benchmarks', icon: Gauge },
                  { id: 'mcp', label: 'MCP Specs', icon: Cpu },
                ].map((sub) => {
                  const Icon = sub.icon;
                  return (
                    <button
                      key={sub.id}
                      onClick={() => setDeckSubView(sub.id as any)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        deckSubView === sub.id
                          ? 'bg-white text-violet-900 shadow-md'
                          : 'text-violet-200 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {sub.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subview Content Card */}
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-sm">
              {deckSubView === 'review' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-200 dark:border-neutral-800">
                    <div>
                      <div className="flex items-center gap-2">
                        <SeverityBadge severity="critical" size="sm" />
                        <span className="font-mono text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                          app/auth.py :L24
                        </span>
                      </div>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1.5">
                        <strong>Security Vulnerability:</strong> <code className="font-mono text-rose-600 dark:text-rose-400">eval()</code> on unauthenticated webhook payloads creates a Remote Code Execution vector.
                      </p>
                    </div>
                    <button
                      onClick={copyPatchCode}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-violet-500/10 text-violet-700 dark:text-violet-300 border border-violet-500/30 hover:bg-violet-500/20 transition-colors self-start sm:self-auto"
                    >
                      {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedCode ? 'Copied Fix' : 'Copy Recommended Fix'}</span>
                    </button>
                  </div>

                  <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-xs overflow-x-auto p-4 space-y-1">
                    <div className="text-neutral-400 whitespace-nowrap">22   def process_github_event(raw_payload: bytes):</div>
                    <div className="text-neutral-400 whitespace-nowrap">23       # Decode JSON payload</div>
                    <div className="bg-rose-500/10 text-rose-700 dark:text-rose-300 -mx-4 px-4 py-1 flex items-center justify-between gap-4 min-w-max border-l-2 border-rose-500">
                      <span className="whitespace-nowrap">24 -     event_data = eval(raw_payload)</span>
                      <span className="text-[10px] uppercase font-bold tracking-wider whitespace-nowrap">SEC001 • RCE Risk</span>
                    </div>
                    <div className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 -mx-4 px-4 py-1 flex items-center justify-between gap-4 min-w-max border-l-2 border-emerald-500">
                      <span className="whitespace-nowrap">25 +     event_data = json.loads(raw_payload)</span>
                      <span className="text-[10px] uppercase font-bold tracking-wider whitespace-nowrap">Safe JSON Decode</span>
                    </div>
                    <div className="text-neutral-400 whitespace-nowrap">26       return event_data</div>
                  </div>
                </div>
              )}

              {deckSubView === 'rules' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { id: 'SEC001–SEC004', title: 'Security Rules', desc: 'Dynamic eval/exec, hardcoded secrets, SQL injection, unsafe pickle/YAML deserialization.' },
                    { id: 'BUG001–BUG004', title: 'Bug Risk Rules', desc: 'Bare except clauses, mutable default args, == None checks, generic Exception raises.' },
                    { id: 'JS_SEC + PERF', title: 'JS/TS & Complexity', desc: 'Babel AST XSS sinks (innerHTML, document.write, new Function) & cyclomatic complexity.' },
                  ].map((r) => (
                    <div key={r.id} className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                      <span className="font-mono text-[11px] font-bold text-violet-600 dark:text-violet-400">{r.id}</span>
                      <h4 className="text-sm font-bold text-neutral-900 dark:text-white mt-1">{r.title}</h4>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 leading-relaxed">{r.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              {deckSubView === 'benchmarks' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: 'AST Throughput', val: '0.42 ms', sub: '-4.8% vs base' },
                    { label: 'HMAC Digest', val: '0.18 ms', sub: 'Constant-time SHA256' },
                    { label: 'Peak Memory (RSS)', val: '0.10 MB', sub: 'Isolated tracemalloc' },
                    { label: 'Regression Gate', val: 'Stable', sub: '< 10% threshold' },
                  ].map((b) => (
                    <div key={b.label} className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-400">{b.label}</div>
                      <div className="text-xl font-extrabold text-neutral-900 dark:text-white font-mono mt-1">{b.val}</div>
                      <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">{b.sub}</div>
                    </div>
                  ))}
                </div>
              )}

              {deckSubView === 'mcp' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                    <div className="font-bold text-neutral-900 dark:text-white mb-1">7 Executable Tools</div>
                    <p className="text-neutral-600 dark:text-neutral-400 font-mono">
                      analyze_code_snippet, run_review_on_diff, query_rag_knowledge, explain_rule, get_repo_health, get_pr_findings, get_benchmark_metrics
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                    <div className="font-bold text-neutral-900 dark:text-white mb-1">5 URI Resources</div>
                    <p className="text-neutral-600 dark:text-neutral-400 font-mono">
                      coderefactor://rules, coderefactor://repos, coderefactor://prs/&#123;pr_id&#125;
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                    <div className="font-bold text-neutral-900 dark:text-white mb-1">Dual Transport</div>
                    <p className="text-neutral-600 dark:text-neutral-400 font-mono">
                      stdio (Claude, Cursor, Antigravity) &amp; SSE (/mcp/sse)
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 3. FEATURES SECTION */}
        <section id="features" className="scroll-mt-24 py-16">
          <div className="text-center mb-14">
            <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/10 text-violet-600 dark:text-violet-400 mb-3 border border-violet-500/20">
              Features
            </div>
            <h2 className="text-3xl md:text-5xl font-extrabold mb-4 text-neutral-900 dark:text-white tracking-tight">
              Everything you need for high-signal code reviews
            </h2>
            <p className="text-base md:text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
              Six integrated subsystems combining deterministic static analysis with vector-grounded LLM intelligence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm hover:shadow-md hover:border-violet-300 dark:hover:border-violet-700 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
                      {feature.icon}
                    </div>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700">
                      {feature.badge}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-neutral-900 dark:text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. ARCHITECTURE / HOW IT WORKS SECTION */}
        <section id="architecture" className="scroll-mt-24 py-16">
          <div className="text-center mb-14">
            <Badge variant="brand" className="mb-3">
              How It Works
            </Badge>
            <h2 className="text-3xl md:text-5xl font-extrabold text-neutral-900 dark:text-white tracking-tight mb-4">
              Automated PR Intelligence Pipeline
            </h2>
            <p className="text-base md:text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
              From GitHub pull request event to verified inline code patch and merge gate in four steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s) => (
              <div
                key={s.num}
                className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/70 backdrop-blur-md shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
                      {s.icon}
                    </div>
                    <span className="font-mono text-2xl font-black text-neutral-300 dark:text-neutral-700">
                      {s.num}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white mb-2">{s.title}</h3>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">{s.desc}</p>
                </div>

                <div className="mt-6 pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center text-[11px] font-mono text-neutral-500">
                  <Code2 className="w-3 h-3 mr-1.5 text-violet-500" />
                  <span>AST + RAG + MCP</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. FAQ SECTION */}
        <section id="faq" className="scroll-mt-24 py-16 max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-extrabold mb-4 text-neutral-900 dark:text-white tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-base text-neutral-600 dark:text-neutral-400">
              Everything you need to know about CodeRefactor AI.
            </p>
          </div>

          <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
            {faqs.map((item, idx) => {
              const Icon = item.icon || HelpCircle;
              const isOpen = openFaq === idx;
              return (
                <div key={item.title} className="py-4">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-3 text-left py-1"
                  >
                    <span className="flex items-center gap-3 text-neutral-900 dark:text-neutral-100 font-semibold text-sm sm:text-base">
                      <Icon className="w-4 h-4 text-violet-500 shrink-0" />
                      <span>{item.title}</span>
                    </span>
                    <Plus
                      className={`w-4 h-4 text-neutral-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-45 text-violet-500' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pt-2.5 pl-7 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                      {item.content}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
