import React from 'react';
import { Code2, Cpu, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../ui/Accordion';

export const FaqSection: React.FC = () => {
  const items = [
    {
      icon: Sparkles,
      title: 'What is CodeRefactor AI?',
      content:
        'CodeRefactor AI is an automated PR review, AST static analysis, RAG vector knowledge retrieval, and runtime performance benchmarking platform engineered for modern software teams.',
    },
    {
      icon: Code2,
      title: 'How does it avoid false positives and duplicate PR comments?',
      content:
        'Deterministic AST analyzers (Python ast and Node.js @babel/parser) validate syntax trees directly, while SHA-256 content fingerprinting guarantees identical comments are never posted twice across PR updates.',
    },
    {
      icon: Cpu,
      title: 'How does Model Context Protocol (MCP) integration work?',
      content:
        'The backend mounts an MCP server over both local stdio and remote SSE (/mcp/sse), exposing 7 executable analysis tools, 5 read-only URIs, and 3 prompts for Claude Desktop, Cursor, and Antigravity IDE.',
    },
    {
      icon: ShieldCheck,
      title: 'How does the Auto-Merge Quality Gate protect main branches?',
      content:
        'Each PR enforces a zero-tolerance gate across Critical, High, Medium, and Low findings. When all findings reach zero it becomes eligible for auto-merge, with explicit audited Force Merge override tracking.',
    },
    {
      icon: Lock,
      title: 'Can recruiters or professors test everything without configuring GitHub OAuth?',
      content:
        'Click "Try Instant Demo" to sign in immediately and explore a sample pull request review, analytics, the rule knowledge base, and the MCP Playground. Sign in with GitHub to track repositories and attach screenshots.',
    },
  ];

  return (
    <section id="faq" className="scroll-mt-24 py-20 sm:py-28 px-2">
      <div className="text-center mb-14">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-neutral-800 dark:text-neutral-100">
          Frequently Asked Questions
        </h2>
        <p className="text-base sm:text-lg md:text-xl text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto">
          Everything you need to know about CodeRefactor AI and how the review platform works.
        </p>
      </div>

      <Accordion className="max-w-4xl mx-auto" defaultValue={['item-1']}>
        {items.map((item, index) => {
          const Icon = item.icon;
          return (
            <AccordionItem key={item.title} value={`item-${index + 1}`}>
              <AccordionTrigger>
                <span className="flex items-center gap-4">
                  <Icon className="size-4 shrink-0 text-muted-foreground" />
                  <span>{item.title}</span>
                </span>
              </AccordionTrigger>
              <AccordionContent>{item.content}</AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </section>
  );
};
