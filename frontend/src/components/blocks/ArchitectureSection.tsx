import React from 'react';
import { Avatar, AvatarFallback } from '../ui/Avatar';
import { Card, CardContent } from '../ui/Card';
import { Reveal } from '../ui/Reveal';
import { BrainCircuit, Code2, Cpu, GitMerge, ShieldCheck, Zap } from 'lucide-react';

const engines = [
  {
    name: 'AST Rule Engine',
    role: 'Python ast & @babel/parser',
    description:
      'Parses changed syntax trees deterministically to detect RCE, SQL injection, secrets, XSS sinks, and complexity.',
    initials: '01',
    icon: Code2,
  },
  {
    name: 'Vector RAG Store',
    role: 'TF-IDF & ChromaDB Context',
    description:
      'Retrieves authoritative rule specs and historical PR precedents before generating review guidance.',
    initials: '02',
    icon: BrainCircuit,
  },
  {
    name: 'Groq Cloud Reviewer',
    role: 'Llama 3.3 70B Inference',
    description:
      'Synthesizes executive risk summaries and targeted inline patches with SHA-256 comment deduplication.',
    initials: '03',
    icon: Zap,
  },
  {
    name: 'Gate & Sandbox Profiler',
    role: 'Latency, Memory & Auto-Merge',
    description:
      'Tracks execution latency deltas and enforces zero-defect merge gates with full MCP IDE integration.',
    initials: '04',
    icon: GitMerge,
  },
];

export const ArchitectureSection: React.FC = () => {
  return (
    <section id="architecture" className="scroll-mt-24 max-w-7xl mx-auto py-16 px-2 sm:px-4">
      <Reveal className="text-center mb-16">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-neutral-800 dark:text-neutral-100">
          Automated Review Pipeline
        </h2>
        <p className="text-base sm:text-lg md:text-xl text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto">
          Four tightly integrated subsystems transform every pull request into verified inline patches and telemetry.
        </p>
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {engines.map((engine, index) => {
          const Icon = engine.icon;
          return (
            <Reveal key={engine.name} delay={index * 100} className="h-full">
              <Card
                elevation="default"
                className="group hover:shadow-lg transition-all duration-300 border border-border h-full"
              >
                <CardContent className="p-6 text-center flex flex-col justify-between h-full">
                  <div>
                    <Avatar className="w-24 h-24 mx-auto mb-5 bg-secondary border border-border">
                      <AvatarFallback className="text-xl font-bold font-mono bg-secondary text-foreground flex flex-col items-center gap-1">
                        <Icon className="w-6 h-6 text-foreground" />
                        <span className="text-xs text-muted-foreground">{engine.initials}</span>
                      </AvatarFallback>
                    </Avatar>

                    <h3 className="text-lg font-bold mb-1 text-foreground">{engine.name}</h3>
                    <p className="text-xs font-mono font-medium text-muted-foreground mb-3">{engine.role}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4">{engine.description}</p>
                  </div>

                  <div className="flex justify-center gap-4 pt-3 border-t border-border text-muted-foreground">
                    <span className="inline-flex items-center gap-1 text-xs font-mono">
                      <ShieldCheck className="w-4 h-4" />
                      Verified
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-mono">
                      <Cpu className="w-4 h-4" />
                      MCP Ready
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
};
