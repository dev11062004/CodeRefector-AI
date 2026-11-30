import React from 'react';
import { Avatar, AvatarFallback } from '../ui/Avatar';
import { Marquee } from '../ui/Marquee';
import { cn } from '../../lib/utils';

const ruleChecks = [
  {
    name: 'Dynamic Execution Check',
    code: 'SEC001 • Critical',
    body: 'Flags eval() and exec() invocations on untrusted inputs and suggests safe JSON deserialization.',
    initials: 'S1',
  },
  {
    name: 'Hardcoded Secret Scanner',
    code: 'SEC002 • Critical',
    body: 'Detects exposed API tokens, private secrets, and passwords before credentials ever hit main.',
    initials: 'S2',
  },
  {
    name: 'SQL Injection Guard',
    code: 'SEC003 • Critical',
    body: 'Identifies string concatenation or f-strings inside cursor.execute() SQL calls and enforces parameterized queries.',
    initials: 'S3',
  },
  {
    name: 'Unsafe Deserialization',
    code: 'SEC004 • High',
    body: 'Catches pickle.loads() and unrestricted yaml.load() patterns across Python services.',
    initials: 'S4',
  },
  {
    name: 'XSS Sink Detection',
    code: 'JS_SEC • Critical',
    body: 'Uses @babel/parser to catch document.write(), innerHTML, and new Function() risks in JS/TS diffs.',
    initials: 'JS',
  },
  {
    name: 'Complexity & Bug Risks',
    code: 'BUG001–PERF002',
    body: 'Detects mutable default arguments, bare except blocks, cyclomatic complexity > 10, and dead imports.',
    initials: 'BG',
  },
];

const firstRow = ruleChecks.slice(0, 3);
const secondRow = ruleChecks.slice(3);

const RuleMarqueeCard: React.FC<{
  initials: string;
  name: string;
  code: string;
  body: string;
}> = ({ initials, name, code, body }) => {
  return (
    <figure
      className={cn(
        'relative h-full w-72 cursor-pointer overflow-hidden rounded-xl border p-4 transition-colors',
        'border-neutral-950/10 bg-muted/40 hover:bg-muted/80',
        'dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]'
      )}
    >
      <div className="flex flex-row items-center gap-3">
        <Avatar className="size-10 shrink-0 bg-background border border-border">
          <AvatarFallback className="text-xs font-mono font-bold text-foreground bg-secondary">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col min-w-0">
          <figcaption className="text-sm font-semibold text-foreground truncate">{name}</figcaption>
          <p className="text-xs font-mono text-muted-foreground truncate">{code}</p>
        </div>
      </div>
      <blockquote className="mt-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
        {body}
      </blockquote>
    </figure>
  );
};

export const RulesMarqueeSection: React.FC = () => {
  return (
    <section id="rules-marquee" className="scroll-mt-24 max-w-7xl mx-auto py-20 sm:py-24">
      <div className="text-center mb-14 px-4">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-neutral-800 dark:text-neutral-100">
          Built-In Static Rules &amp; Checks
        </h2>
        <p className="text-base sm:text-lg md:text-xl text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto">
          Deterministic AST inspection rules paired with vector-grounded remediation examples across Python and TypeScript.
        </p>
      </div>

      <div className="relative flex w-full flex-col items-center justify-center overflow-hidden gap-3">
        <Marquee pauseOnHover className="[--duration:25s]">
          {firstRow.map((rule) => (
            <RuleMarqueeCard key={rule.code} {...rule} />
          ))}
        </Marquee>
        <Marquee reverse pauseOnHover className="[--duration:25s]">
          {secondRow.map((rule) => (
            <RuleMarqueeCard key={rule.code} {...rule} />
          ))}
        </Marquee>

        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/6 sm:w-1/4 bg-gradient-to-r from-background to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/6 sm:w-1/4 bg-gradient-to-l from-background to-transparent" />
      </div>
    </section>
  );
};
