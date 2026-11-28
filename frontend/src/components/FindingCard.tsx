import React, { useState } from 'react';
import { Finding } from '../types';
import { SeverityBadge } from './SeverityBadge';
import { ChevronDown, ChevronUp, Sparkles, FileCode, Check, Copy } from 'lucide-react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { RAGInsightBadge } from './RAGInsightBadge';

export interface FindingCardProps {
  finding: Finding;
}

export const FindingCard: React.FC<FindingCardProps> = ({ finding }) => {
  const [expanded, setExpanded] = useState(true);
  const [copied, setCopied] = useState(false);

  const copySuggestion = () => {
    if (finding.ai_suggestion) {
      navigator.clipboard?.writeText(finding.ai_suggestion).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Card elevation="default" className="hover:border-violet-300 dark:hover:border-violet-700 transition-all duration-200">
      {/* Finding Header */}
      <div className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-900/80">
        <div className="flex items-center gap-2.5 flex-wrap">
          <SeverityBadge severity={finding.severity} size="sm" />

          <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 font-semibold border border-neutral-200 dark:border-neutral-700">
            {finding.rule_id}
          </span>

          <span className="text-[11px] uppercase tracking-wider font-semibold text-neutral-600 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-md">
            {finding.category}
          </span>

          <div className="flex items-center gap-1.5 text-xs font-mono min-w-0">
            <FileCode className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <span className="text-neutral-700 dark:text-neutral-300 font-medium break-all">{finding.file_path}</span>
            <span className="text-violet-600 dark:text-violet-400 font-bold shrink-0">:L{finding.line_number}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <RAGInsightBadge ruleId={finding.rule_id} filePath={finding.file_path} />

          {finding.ai_suggestion && (
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setExpanded(!expanded)}
              icon={<Sparkles className="w-3.5 h-3.5 text-violet-500" />}
            >
              <span>{expanded ? 'Hide Fix' : 'Show AI Fix'}</span>
              {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </Button>
          )}
        </div>
      </div>

      {/* Finding Description */}
      <div className="p-4 sm:px-6 text-sm text-neutral-700 dark:text-neutral-200 leading-relaxed font-sans">
        {finding.message}
      </div>

      {/* AI Suggested Fix Box */}
      {finding.ai_suggestion && expanded && (
        <div className="px-4 pb-4 sm:px-6 sm:pb-6">
          <div className="rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-violet-500/25 p-4 shadow-sm relative">
            <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300">
                <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                <span>AI Recommended Patch</span>
              </div>
              <Button
                variant="outline"
                size="xs"
                onClick={copySuggestion}
                icon={copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
              >
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </div>

            <div className="text-xs text-emerald-800 dark:text-emerald-300 font-mono whitespace-pre-wrap overflow-x-auto leading-relaxed bg-white dark:bg-neutral-900 p-3 rounded-lg border border-neutral-200 dark:border-neutral-800">
              {finding.ai_suggestion}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};
