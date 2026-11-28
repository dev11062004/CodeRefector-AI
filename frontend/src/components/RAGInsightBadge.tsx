import React, { useState } from 'react';
import { BrainCircuit, BookOpen, History, X, Sparkles } from 'lucide-react';
import { ragApi } from '../services/ragApi';
import { RAGSearchDocument, RuleKnowledge } from '../types';

interface RAGInsightBadgeProps {
  ruleId: string;
  filePath: string;
}

export const RAGInsightBadge: React.FC<RAGInsightBadgeProps> = ({ ruleId, filePath }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ruleInfo, setRuleInfo] = useState<RuleKnowledge | null>(null);
  const [similarFindings, setSimilarFindings] = useState<RAGSearchDocument[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ruleData, similarData] = await Promise.all([
        ragApi.getRuleDetail(ruleId).catch(() => null),
        ragApi.getSimilarFindings(ruleId, filePath, 2).catch(() => []),
      ]);
      setRuleInfo(ruleData);
      setSimilarFindings(similarData);
    } catch (e) {
      console.error('Failed to load RAG insights', e);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = () => {
    if (!open && !ruleInfo && similarFindings.length === 0) {
      loadData();
    }
    setOpen(!open);
  };

  return (
    <>
      <button
        onClick={handleToggle}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-violet-500/10 hover:bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-500/30 transition-all duration-200 group"
        title="View RAG Knowledge Base rules & historical precedents"
      >
        <BrainCircuit className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform" />
        <span>RAG Insights</span>
      </button>

      {/* Modal / Drawer for RAG Precedents */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center">
                  <BrainCircuit className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                    RAG Knowledge Base &amp; Code Precedents
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/30">
                      {ruleId}
                    </span>
                  </h3>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Context grounded from vector knowledge store
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto space-y-6 text-sm">
              {loading ? (
                <div className="py-12 flex flex-col items-center justify-center space-y-3">
                  <div className="w-6 h-6 border-2 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Querying vector knowledge base...
                  </p>
                </div>
              ) : (
                <>
                  {/* Official Rule Specification */}
                  {ruleInfo && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                        <BookOpen className="w-3.5 h-3.5 text-violet-500" />
                        <span>Rule Specification &amp; Standard</span>
                      </div>
                      <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 space-y-2">
                        <h4 className="text-sm font-semibold text-neutral-900 dark:text-white">{ruleInfo.title}</h4>
                        <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                          {ruleInfo.description}
                        </p>
                        <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800">
                          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 block mb-1">
                            Official Remediation Guideline:
                          </span>
                          <p className="text-xs text-neutral-700 dark:text-neutral-200">{ruleInfo.remediation}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Historical Precedents in Codebase */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                      <History className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Historical Precedents in this Project</span>
                    </div>

                    {similarFindings.length === 0 ? (
                      <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-center text-xs text-neutral-500 dark:text-neutral-400">
                        No previous violations of {ruleId} recorded in historical memory yet. This review will be indexed as precedent.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {similarFindings.map((item, idx) => (
                          <div
                            key={idx}
                            className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 hover:border-violet-400 dark:hover:border-violet-700 rounded-xl p-4 transition-all"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-mono text-violet-700 dark:text-violet-300 font-semibold truncate max-w-sm">
                                {item.metadata?.file_path || 'Historical File'}
                              </span>
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                                {Math.round(item.similarity * 100)}% match
                              </span>
                            </div>
                            <div className="text-xs text-neutral-700 dark:text-neutral-300 font-mono bg-white dark:bg-neutral-900 p-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 whitespace-pre-wrap">
                              {item.document}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/60 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                Grounded via RAG Vector Embeddings
              </span>
              <button
                onClick={() => setOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
