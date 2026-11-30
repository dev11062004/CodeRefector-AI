import React from 'react';
import {
  BrainCircuit,
  Code2,
  Cpu,
  Gauge,
  GitMerge,
  Zap,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Reveal } from '../ui/Reveal';

const features = [
  {
    title: 'Deterministic AST Rules',
    description:
      'Detects SQL injection, dynamic eval/exec, hardcoded credentials, and JS/TS XSS sinks using Python AST and @babel/parser.',
    icon: <Code2 className="w-6 h-6" />,
  },
  {
    title: 'Groq Cloud AI Reviews',
    description:
      'High-speed LLM inference synthesizes executive risk summaries and targeted inline patches grounded in project context.',
    icon: <Zap className="w-6 h-6" />,
  },
  {
    title: 'RAG Vector Knowledge Memory',
    description:
      'Vector embeddings index authoritative rule standards and prior PR fixes to eliminate noisy false positives.',
    icon: <BrainCircuit className="w-6 h-6" />,
  },
  {
    title: 'Sandboxed Performance Profiler',
    description:
      'Measures base vs. PR execution latency (ms) and peak RSS memory (MB) to flag performance regressions pre-merge.',
    icon: <Gauge className="w-6 h-6" />,
  },
  {
    title: 'Zero-Tolerance Auto-Merge Gate',
    description:
      'Enforces a strict 0-defect threshold across Critical, High, Medium, and Low findings with audited override controls.',
    icon: <GitMerge className="w-6 h-6" />,
  },
  {
    title: 'Model Context Protocol (MCP)',
    description:
      'Exposes 7 executable tools, 5 read-only URIs, and 3 prompts over stdio and SSE for Claude Desktop, Cursor, and IDEs.',
    icon: <Cpu className="w-6 h-6" />,
  },
];

export const FeatureSection: React.FC = () => {
  return (
    <section id="features" className="scroll-mt-24 max-w-7xl mx-auto py-16">
      <Reveal className="text-center mb-16">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-neutral-800 dark:text-neutral-100">
          Why Choose CodeRefactor AI?
        </h2>
        <p className="text-base sm:text-lg md:text-xl text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto">
          High-signal automated code reviews combining deterministic syntax inspection with vector-grounded AI intelligence.
        </p>
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 relative z-10">
        {features.map((feature, index) => (
          <Reveal key={feature.title} delay={index * 80} className="h-full">
            <FeatureItem {...feature} index={index} />
          </Reveal>
        ))}
      </div>
    </section>
  );
};

const FeatureItem: React.FC<{
  title: string;
  description: string;
  icon: React.ReactNode;
  index: number;
}> = ({ title, description, icon, index }) => {
  return (
    <div
      className={cn(
        'flex flex-col lg:border-r py-10 relative group/feature border-border h-full',
        (index === 0 || index === 3) && 'lg:border-l',
        index < 3 && 'lg:border-b'
      )}
    >
      {index < 3 && (
        <div className="opacity-0 group-hover/feature:opacity-100 transition duration-200 absolute inset-0 h-full w-full bg-gradient-to-t from-neutral-100 dark:from-neutral-800/70 to-transparent pointer-events-none" />
      )}
      {index >= 3 && (
        <div className="opacity-0 group-hover/feature:opacity-100 transition duration-200 absolute inset-0 h-full w-full bg-gradient-to-b from-neutral-100 dark:from-neutral-800/70 to-transparent pointer-events-none" />
      )}

      <div className="mb-4 relative z-10 px-8 sm:px-10 text-muted-foreground group-hover/feature:text-primary transition duration-200">
        {icon}
      </div>

      <div className="text-lg font-bold mb-2 relative z-10 px-8 sm:px-10">
        <div className="absolute left-0 inset-y-0 h-6 group-hover/feature:h-8 w-1 rounded-tr-full rounded-br-full bg-neutral-300 dark:bg-neutral-700 group-hover/feature:bg-primary transition-all duration-200 origin-center" />
        <span className="group-hover/feature:translate-x-2 transition duration-200 inline-block text-foreground">
          {title}
        </span>
      </div>

      <p className="text-sm text-muted-foreground max-w-xs relative z-10 px-8 sm:px-10 leading-relaxed">
        {description}
      </p>
    </div>
  );
};
