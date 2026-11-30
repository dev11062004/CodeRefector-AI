import React, { useState, useEffect } from 'react';
import {
  BrainCircuit,
  Search,
  BookOpen,
  History,
  RefreshCw,
  Sparkles,
  Check,
  Copy,
} from 'lucide-react';
import { ragApi } from '../services/ragApi';
import { RAGStatus, RuleKnowledge, RAGSearchDocument } from '../types';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ToggleGroup, ToggleGroupItem } from '../components/ui/ToggleGroup';

export const RAGQueryPage: React.FC = () => {
  const [status, setStatus] = useState<RAGStatus | null>(null);
  const [rules, setRules] = useState<RuleKnowledge[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [collectionType, setCollectionType] = useState<'all' | 'rules' | 'history'>('all');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<{
    rules: RAGSearchDocument[];
    history: RAGSearchDocument[];
  } | null>(null);
  const [reindexing, setReindexing] = useState(false);
  const [reindexNotice, setReindexNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'search' | 'rules'>('search');

  const presetQueries = [
    'SQL injection parameterized query fixes',
    'Hardcoded API keys and secrets remediation',
    'Dynamic eval / exec risks',
    'Bare except clauses anti-pattern',
    'High cyclomatic complexity refactoring',
    'Unsafe innerHTML DOM XSS',
  ];

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [statusRes, rulesRes] = await Promise.all([
        ragApi.getStatus().catch(() => null),
        ragApi.getRules().catch(() => []),
      ]);
      if (statusRes?.data) setStatus(statusRes.data);
      if (rulesRes) setRules(rulesRes);
    } catch (e) {
      console.error('Error loading RAG initial data', e);
    }
  };

  const handleSearch = async (queryText?: string) => {
    const q = queryText !== undefined ? queryText : searchQuery;
    if (!q.trim()) return;

    setIsSearching(true);
    setActiveTab('search');
    try {
      const res = await ragApi.query(q, collectionType, 6);
      setSearchResults({
        rules: res.results.rules || [],
        history: res.results.historical_findings || [],
      });
    } catch (e) {
      console.error('RAG search error', e);
    } finally {
      setIsSearching(false);
    }
  };

  const handleReindex = async () => {
    setReindexing(true);
    setReindexNotice(null);
    try {
      const res = await ragApi.reindex();
      if (res.stats) setStatus(res.stats);
      setReindexNotice({
        type: 'success',
        message: `Knowledge base updated! ${res.rules_indexed} rules and ${res.findings_indexed} historical findings indexed.`,
      });
    } catch (e: any) {
      setReindexNotice({
        type: 'error',
        message: `Failed to reindex vector store: ${e?.message || e}`,
      });
    } finally {
      setReindexing(false);
    }
  };

  const copyCode = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-12 space-y-8">
      {/* ChatDeck Clean Header Block */}
      <div className="rounded-xl border border-border bg-muted/40 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <Badge variant="outline" size="sm">
              <BrainCircuit className="w-3.5 h-3.5 mr-1" />
              Vector Memory &amp; Knowledge Base
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Retrieval-Augmented Generation (RAG)
            </h1>
            <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
              Grounds automated PR reviews using persistent vector embeddings of authoritative AST rule specifications, security standards, and historical code fixes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="sm"
              onClick={handleReindex}
              disabled={reindexing}
              className="rounded-full px-4 h-9"
              icon={<RefreshCw className={`w-3.5 h-3.5 ${reindexing ? 'animate-spin' : ''}`} />}
            >
              <span>{reindexing ? 'Re-indexing...' : 'Sync Vector Store'}</span>
            </Button>
          </div>
        </div>

        {/* Clean Stat Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-border">
          <div className="bg-card rounded-xl p-3 border border-border">
            <span className="text-[11px] text-muted-foreground font-medium block">Vector Engine</span>
            <span className="text-sm font-bold text-foreground capitalize">{status?.backend || 'TF-IDF'}</span>
          </div>
          <div className="bg-card rounded-xl p-3 border border-border">
            <span className="text-[11px] text-muted-foreground font-medium block">Rule Specs Indexed</span>
            <span className="text-sm font-bold text-foreground">{status?.rule_knowledge_count ?? rules.length}</span>
          </div>
          <div className="bg-card rounded-xl p-3 border border-border">
            <span className="text-[11px] text-muted-foreground font-medium block">Historical Findings</span>
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
              {status?.historical_findings_count ?? 0}
            </span>
          </div>
          <div className="bg-card rounded-xl p-3 border border-border">
            <span className="text-[11px] text-muted-foreground font-medium block">RAG Status</span>
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Active
            </span>
          </div>
        </div>
      </div>

      {reindexNotice && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
            reindexNotice.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          <span>{reindexNotice.message}</span>
          <button
            type="button"
            onClick={() => setReindexNotice(null)}
            className="text-xs font-semibold opacity-75 hover:opacity-100 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation Pill Switcher */}
      <ToggleGroup
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as 'search' | 'rules')}
      >
        <ToggleGroupItem value="search">
          <Search className="w-3.5 h-3.5" />
          <span>Semantic Search &amp; Ask</span>
        </ToggleGroupItem>

        <ToggleGroupItem value="rules">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Rule Knowledge Catalog ({rules.length})</span>
        </ToggleGroupItem>
      </ToggleGroup>

      {activeTab === 'search' ? (
        <div className="space-y-6">
          {/* Search Box */}
          <Card elevation="default" className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Ask a question or search code patterns (e.g. 'How to fix SQL injection in queries?')..."
                  className="w-full pl-10 pr-4 py-2 rounded-lg bg-background border border-border text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={collectionType}
                  onChange={(e) => setCollectionType(e.target.value as any)}
                  className="px-3 py-2 rounded-lg bg-background border border-border text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="all">All Vector Stores</option>
                  <option value="rules">Rule Knowledge</option>
                  <option value="history">Historical Precedents</option>
                </select>

                <Button
                  variant="primary"
                  size="md"
                  onClick={() => handleSearch()}
                  disabled={isSearching}
                  className="rounded-lg"
                  icon={<Sparkles className={`w-4 h-4 ${isSearching ? 'animate-spin' : ''}`} />}
                >
                  <span>{isSearching ? 'Searching...' : 'Search RAG'}</span>
                </Button>
              </div>
            </div>

            {/* Preset Query Chips */}
            <div className="flex items-center gap-2 flex-wrap pt-2">
              <span className="text-xs text-muted-foreground font-medium">Try asking:</span>
              {presetQueries.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSearchQuery(preset);
                    handleSearch(preset);
                  }}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-secondary hover:bg-muted text-foreground border border-border transition-colors cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </Card>

          {/* Search Results Display */}
          {searchResults && (
            <div className="space-y-6">
              {searchResults.rules.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-foreground uppercase tracking-wider">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Matched Rule Specifications ({searchResults.rules.length})</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {searchResults.rules.map((item, idx) => (
                      <Card
                        key={idx}
                        elevation="default"
                        className="p-5 hover:border-neutral-400 dark:hover:border-neutral-600 transition-all"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-secondary text-foreground border border-border">
                            {item.metadata?.rule_id || item.id}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                            {Math.round(item.similarity * 100)}% match
                          </span>
                        </div>
                        <h4 className="text-sm font-semibold text-foreground mb-2">
                          {item.metadata?.title}
                        </h4>
                        <div className="text-xs text-foreground font-mono whitespace-pre-wrap bg-muted/50 p-3 rounded-lg border border-border leading-relaxed max-h-56 overflow-y-auto">
                          {item.document}
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.history.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-foreground uppercase tracking-wider">
                    <History className="w-3.5 h-3.5" />
                    <span>Matched Historical PR Precedents ({searchResults.history.length})</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {searchResults.history.map((item, idx) => (
                      <Card
                        key={idx}
                        elevation="default"
                        className="p-5 hover:border-neutral-400 dark:hover:border-neutral-600 transition-all"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-mono text-xs font-bold text-foreground">
                            {item.metadata?.file_path || 'PR Code File'}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                            {Math.round(item.similarity * 100)}% match
                          </span>
                        </div>
                        <div className="text-xs text-foreground font-mono whitespace-pre-wrap bg-muted/50 p-3 rounded-lg border border-border leading-relaxed max-h-48 overflow-y-auto">
                          {item.document}
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.rules.length === 0 && searchResults.history.length === 0 && (
                <Card elevation="default" className="p-12 text-center border-dashed">
                  <BrainCircuit className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <h4 className="text-sm font-semibold text-foreground">No matches found</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    Try broadening your search query or choosing "All Vector Stores".
                  </p>
                </Card>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {rules.map((rule) => (
              <Card key={rule.rule_id} elevation="default" className="p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold px-2.5 py-1 rounded-lg bg-secondary text-foreground border border-border">
                      {rule.rule_id}
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-foreground">{rule.title}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">
                          {rule.category}
                        </span>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 uppercase">
                          {rule.severity}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-foreground leading-relaxed font-sans">{rule.description}</p>

                <div className="rounded-xl bg-muted/40 border border-border p-3 text-xs text-foreground">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400 block mb-1">
                    Authoritative Recommendation:
                  </span>
                  {rule.remediation}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2">
                  {rule.example_bad && (
                    <div className="rounded-xl bg-rose-50/50 dark:bg-neutral-950 border border-rose-200 dark:border-rose-500/25 p-3.5 relative">
                      <div className="text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center justify-between mb-2">
                        <span>❌ Anti-Pattern / Risky Code:</span>
                        <button
                          type="button"
                          onClick={() => copyCode(`bad_${rule.rule_id}`, rule.example_bad!)}
                          className="text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          {copiedId === `bad_${rule.rule_id}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <pre className="text-xs text-rose-800 dark:text-rose-300 font-mono whitespace-pre-wrap overflow-x-auto">
                        {rule.example_bad}
                      </pre>
                    </div>
                  )}

                  {rule.example_good && (
                    <div className="rounded-xl bg-emerald-50/50 dark:bg-neutral-950 border border-emerald-200 dark:border-emerald-500/25 p-3.5 relative">
                      <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center justify-between mb-2">
                        <span>✅ Recommended Secure Fix:</span>
                        <button
                          type="button"
                          onClick={() => copyCode(`good_${rule.rule_id}`, rule.example_good!)}
                          className="text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          {copiedId === `good_${rule.rule_id}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <pre className="text-xs text-emerald-800 dark:text-emerald-300 font-mono whitespace-pre-wrap overflow-x-auto">
                        {rule.example_good}
                      </pre>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
