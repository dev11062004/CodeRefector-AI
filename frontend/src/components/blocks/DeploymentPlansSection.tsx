import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ToggleGroup, ToggleGroupItem } from '../ui/ToggleGroup';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

export const DeploymentPlansSection: React.FC = () => {
  const { loginDemo, loginWithGitHub } = useAuth();
  const [mode, setMode] = useState<'instant' | 'selfhost'>('instant');

  const tiers = [
    {
      name: 'Interactive Demo',
      description: 'Explore CodeRefactor AI instantly in your browser without OAuth setup.',
      instantLabel: 'Free',
      selfHostLabel: '$0',
      sublabel: 'Pre-seeded sandbox access',
      features: [
        'Instant Demo Developer session',
        'Inspect PR findings & AI patches',
        'Run semantic RAG vector search',
        'Execute 7 live MCP tools',
        'Test Force-Merge quality gates',
      ],
      cta: 'Try Instant Demo',
      popular: false,
      action: loginDemo,
    },
    {
      name: 'GitHub Repository Sync',
      description: 'Connect your GitHub account to review real pull requests automatically.',
      instantLabel: 'OSS',
      selfHostLabel: '$0',
      sublabel: 'GitHub Webhook & OAuth ready',
      features: [
        'Python AST & @babel JS/TS inspection',
        'Groq Llama 3.3 70B executive reviews',
        'SHA-256 duplicate comment prevention',
        'Sandboxed latency & RSS profiler',
        'Zero-tolerance auto-merge quality gate',
        'Repository health score & trends',
      ],
      cta: 'Sign in with GitHub',
      popular: true,
      includesPrevious: 'Everything in Interactive Demo, plus',
      action: loginWithGitHub,
    },
    {
      name: 'Self-Hosted Stack',
      description: 'Deploy your own FastAPI + React + Docker stack on AWS Free Tier or local.',
      instantLabel: 'MIT',
      selfHostLabel: '$0',
      sublabel: mode === 'selfhost' ? 'Docker + EC2 Free Tier script' : 'Full source code included',
      features: [
        'Complete FastAPI & React source code',
        'SQLite & PostgreSQL via SQLAlchemy',
        'Built-in TF-IDF + optional ChromaDB RAG',
        'stdio & SSE MCP server transports',
        'Automated AWS EC2 deployment script',
        'Pytest (71 tests) & Vitest (16 tests) suites',
      ],
      cta: mode === 'selfhost' ? 'Launch Live Demo' : 'Start Free Demo',
      popular: false,
      includesPrevious: 'All open-source modules, including',
      action: loginDemo,
    },
  ];

  return (
    <section
      id="deployment"
      className="scroll-mt-24 py-20 sm:py-28 border border-border bg-muted/40 rounded-xl px-4 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center mb-12">
          <Badge variant="outline" className="mb-4 px-3 py-1">
            Platform Access &amp; Modes
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4 text-foreground">
            Run Live or Self-Host Free
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground mb-8">
            Try the interactive demo right away, connect GitHub repositories, or deploy the entire stack on your own server.
          </p>

          <div className="flex items-center justify-center mb-3">
            <ToggleGroup value={mode} onValueChange={(v) => setMode(v as 'instant' | 'selfhost')}>
              <ToggleGroupItem value="instant">Instant Browser Demo</ToggleGroupItem>
              <ToggleGroupItem value="selfhost">Self-Hosted Stack</ToggleGroupItem>
            </ToggleGroup>
          </div>

          <p className="text-sm text-muted-foreground">
            <span className="text-foreground font-semibold">100% Open Architecture</span> — Built on FastAPI, React, Groq &amp; MCP
          </p>
        </div>

        {/* 3-Card Grid matching PricingSection.tsx */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-0 items-stretch">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={cn(
                'p-8 flex flex-col justify-between gap-6 rounded-xl transition-all',
                tier.popular
                  ? 'my-0 lg:my-2 lg:mx-4 bg-card border border-transparent shadow-xl ring-1 ring-black/10 dark:ring-white/15 relative z-10'
                  : 'my-0 lg:my-2 lg:mx-4 bg-muted border border-border lg:scale-[0.99]'
              )}
            >
              <div className="space-y-6">
                <div>
                  <div className="text-lg font-semibold tracking-tight mb-2 text-foreground">
                    {tier.name}
                  </div>
                  <div className="text-muted-foreground text-sm leading-relaxed">
                    {tier.description}
                  </div>
                </div>

                <div>
                  <div className="text-4xl font-bold text-foreground mb-1">
                    {mode === 'instant' ? tier.instantLabel : tier.selfHostLabel}
                  </div>
                  <div className="text-muted-foreground text-sm">{tier.sublabel}</div>
                </div>

                <Button
                  variant={tier.popular ? 'primary' : 'outline'}
                  size="lg"
                  onClick={tier.action}
                  className="w-full rounded-full"
                >
                  {tier.cta}
                </Button>
              </div>

              <div className="pt-4 border-t border-border">
                <ul className="space-y-3 text-sm text-foreground">
                  {tier.includesPrevious && (
                    <li className="font-medium text-foreground">{tier.includesPrevious}:</li>
                  )}
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-3">
                      <Check className="text-muted-foreground size-4 shrink-0 mt-0.5" strokeWidth={2.5} />
                      <span className="text-muted-foreground">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
