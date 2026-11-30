import React from 'react';
import { Card } from '../ui/Card';
import {
  Code2,
  Cpu,
  Database,
  FileCode,
  GitBranch,
  Github,
  Layers,
  Server,
  ShieldCheck,
  Terminal,
  Workflow,
  Zap,
} from 'lucide-react';

const stackItems = [
  { name: 'Python AST', icon: Code2 },
  { name: 'TypeScript', icon: FileCode },
  { name: 'React 18', icon: Layers },
  { name: 'GitHub Webhooks', icon: Github },
  { name: 'FastAPI', icon: Zap },
  { name: 'Groq Cloud AI', icon: Workflow },
  { name: 'MCP Protocol', icon: Cpu },
  { name: 'Babel Parser', icon: Terminal },
  { name: 'PostgreSQL', icon: Database },
  { name: 'Docker Runtime', icon: Server },
  { name: 'Auto-Merge Gate', icon: GitBranch },
  { name: 'HMAC SHA-256', icon: ShieldCheck },
] as const;

export const LogoCarousel: React.FC = () => {
  return (
    <section id="stacks" className="scroll-mt-24 pb-12 sm:pb-16 lg:pb-20 pt-20 sm:pt-24">
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="font-medium text-muted-foreground mb-8 text-sm sm:text-base">
            Built for modern engineering workflows &amp; ecosystems
          </p>

          {/* Logo Carousel with Edge Fade */}
          <div className="relative">
            <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-20 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-20 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

            <div className="overflow-hidden">
              <div className="flex animate-logo-scroll space-x-8 sm:space-x-12 w-max">
                {[...stackItems, ...stackItems].map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <Card
                      key={`${item.name}-${index}`}
                      elevation="flat"
                      className="shrink-0 flex items-center justify-center h-16 w-40 opacity-65 hover:opacity-100 transition-opacity duration-300 border-0 shadow-none ring-0 bg-transparent"
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-6 h-6 text-foreground shrink-0" />
                        <span className="text-foreground text-base font-semibold whitespace-nowrap">
                          {item.name}
                        </span>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
