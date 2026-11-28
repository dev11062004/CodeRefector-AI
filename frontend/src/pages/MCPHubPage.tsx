import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Terminal,
  Server,
  Play,
  Copy,
  Check,
  Code2,
  Database,
  Sparkles,
  ChevronRight,
  RefreshCw,
  Sliders,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import {
  mcpApi,
  MCPStatusResponse,
  MCPToolItem,
  MCPResourceItem,
  MCPPromptItem,
  MCPExecuteResponse,
} from '../services/mcpApi';

export const MCPHubPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'config' | 'playground' | 'resources'>('config');
  const [configClient, setConfigClient] = useState<'claude' | 'cursor' | 'antigravity' | 'sse'>('claude');
  const [copied, setCopied] = useState(false);

  // Status & Data
  const [status, setStatus] = useState<MCPStatusResponse | null>(null);
  const [tools, setTools] = useState<MCPToolItem[]>([]);
  const [resources, setResources] = useState<MCPResourceItem[]>([]);
  const [prompts, setPrompts] = useState<MCPPromptItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Playground state
  const [selectedTool, setSelectedTool] = useState<string>('analyze_code_snippet');
  const [toolInputs, setToolInputs] = useState<Record<string, any>>({
    file_path: 'app/utils.py',
    code: 'def execute_command(user_input):\n    return eval(user_input)\n',
  });
  const [executing, setExecuting] = useState(false);
  const [execResponse, setExecResponse] = useState<MCPExecuteResponse | null>(null);
  const [execDuration, setExecDuration] = useState<number | null>(null);
  const [activeResultView, setActiveResultView] = useState<'visual' | 'raw'>('visual');

  // Resource viewer modal state
  const [readingResource, setReadingResource] = useState<string | null>(null);
  const [resourceContent, setResourceContent] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [statusRes, toolsRes, resourcesRes, promptsRes] = await Promise.all([
        mcpApi.getStatus(),
        mcpApi.getTools(),
        mcpApi.getResources(),
        mcpApi.getPrompts(),
      ]);
      setStatus(statusRes);
      setTools(toolsRes);
      setResources(resourcesRes);
      setPrompts(promptsRes);
    } catch (err: any) {
      setError(err.message || 'Failed to connect to MCP server endpoints.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const applyPreset = (presetName: string) => {
    setExecResponse(null);
    setExecDuration(null);
    if (presetName === 'sec001_eval') {
      setSelectedTool('analyze_code_snippet');
      setToolInputs({
        file_path: 'services/calculator.py',
        code: 'def compute(expr):\n    # Dangerous dynamic code execution\n    return eval(expr)\n',
      });
    } else if (presetName === 'js_xss') {
      setSelectedTool('analyze_code_snippet');
      setToolInputs({
        file_path: 'frontend/src/renderer.js',
        code: 'function renderUserContent(data) {\n    document.write("<div>" + data.bio + "</div>");\n}\n',
      });
    } else if (presetName === 'bug002_mutable') {
      setSelectedTool('analyze_code_snippet');
      setToolInputs({
        file_path: 'core/session.py',
        code: 'def create_user_session(user_id, permissions=[]):\n    permissions.append("read")\n    return {"id": user_id, "perms": permissions}\n',
      });
    } else if (presetName === 'rag_sql') {
      setSelectedTool('query_rag_knowledge');
      setToolInputs({
        query: 'SQL injection string formatting parameterized queries',
        top_k: 2,
        collection: 'rules',
      });
    } else if (presetName === 'explain_rule') {
      setSelectedTool('explain_rule');
      setToolInputs({
        rule_id: 'SEC001',
      });
    } else if (presetName === 'repo_health') {
      setSelectedTool('get_repo_health');
      setToolInputs({});
    }
  };

  const handleExecuteTool = async () => {
    try {
      setExecuting(true);
      const start = performance.now();
      const res = await mcpApi.executeTool(selectedTool, toolInputs);
      const elapsed = Math.round(performance.now() - start);
      setExecResponse(res);
      setExecDuration(elapsed);
    } catch (err: any) {
      setExecResponse({
        success: false,
        tool_name: selectedTool,
        arguments: toolInputs,
        raw_text: err.message,
        result: { error: err.message },
      });
    } finally {
      setExecuting(false);
    }
  };

  const handleReadResource = async (uri: string) => {
    try {
      setReadingResource(uri);
      const data = await mcpApi.readResource(uri);
      setResourceContent(data.data);
    } catch (err: any) {
      setResourceContent({ error: err.message });
    }
  };

  const getClientConfig = () => {
    const cwd = 'e:\\Job-Search\\CodeRefector-AI\\backend';
    const pythonExe = 'e:\\Job-Search\\CodeRefector-AI\\backend\\venv\\Scripts\\python.exe';
    const sseEndpoint = `${import.meta.env.VITE_API_BASE_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:8000')}/mcp/sse`;

    switch (configClient) {
      case 'claude':
        return JSON.stringify(
          {
            mcpServers: {
              coderefactor: {
                command: pythonExe,
                args: ['-m', 'app.mcp.server', '--transport', 'stdio'],
                cwd: cwd,
              },
            },
          },
          null,
          2
        );
      case 'cursor':
        return JSON.stringify(
          {
            mcpServers: {
              'coderefactor-ai': {
                command: pythonExe,
                args: ['-m', 'app.mcp.server', '--transport', 'stdio'],
                cwd: cwd,
              },
            },
          },
          null,
          2
        );
      case 'antigravity':
        return JSON.stringify(
          {
            servers: {
              coderefactor: {
                command: pythonExe,
                args: ['-m', 'app.mcp.server', '--transport', 'stdio'],
                cwd: cwd,
              },
            },
          },
          null,
          2
        );
      case 'sse':
        return JSON.stringify(
          {
            mcpServers: {
              coderefactor_remote: {
                transport: 'sse',
                url: sseEndpoint,
              },
            },
          },
          null,
          2
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-12 space-y-8">
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && !status && (
        <div className="py-12 flex flex-col items-center justify-center space-y-3">
          <RefreshCw className="w-6 h-6 text-violet-500 animate-spin" />
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Loading MCP server inventory...</p>
        </div>
      )}

      {/* ChatDeck Signature Gradient Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-900 via-indigo-900 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-500/20 via-transparent to-transparent pointer-events-none" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center flex-wrap gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shadow-md backdrop-blur-sm">
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Model Context Protocol (MCP) Hub
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/25 text-emerald-200 border border-emerald-500/40 flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Protocol v2024-11-05</span>
              </span>
            </div>
            <p className="text-sm text-violet-200 max-w-2xl leading-relaxed">
              Expose CodeRefactor AI's AST static analysis engine, RAG knowledge vector store, and PR metrics to external AI agents in <strong>Claude Desktop</strong>, <strong>Cursor IDE</strong>, <strong>Antigravity IDE</strong>, and web agents.
            </p>
          </div>

          {/* Glass Metrics Box */}
          <div className="flex items-center space-x-3 bg-black/30 border border-white/10 rounded-xl p-3 backdrop-blur-md">
            <div className="text-center px-3 border-r border-white/10">
              <div className="text-lg font-bold text-white">{status?.inventory?.tools_count || 7}</div>
              <div className="text-[10px] uppercase tracking-wider text-violet-300 font-medium">Tools</div>
            </div>
            <div className="text-center px-3 border-r border-white/10">
              <div className="text-lg font-bold text-violet-300">{status?.inventory?.resources_count || 5}</div>
              <div className="text-[10px] uppercase tracking-wider text-violet-300 font-medium">Resources</div>
            </div>
            <div className="text-center px-3">
              <div className="text-lg font-bold text-emerald-300">{status?.inventory?.prompts_count || 3}</div>
              <div className="text-[10px] uppercase tracking-wider text-violet-300 font-medium">Prompts</div>
            </div>
          </div>
        </div>

        {/* White-pill Sub-View Switcher */}
        <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2 relative z-10">
          <button
            onClick={() => setActiveTab('config')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'config'
                ? 'bg-white text-violet-900 shadow-md'
                : 'text-violet-200 hover:text-white hover:bg-white/10'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Client Setup &amp; Config</span>
          </button>
          <button
            onClick={() => setActiveTab('playground')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'playground'
                ? 'bg-white text-violet-900 shadow-md'
                : 'text-violet-200 hover:text-white hover:bg-white/10'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>Interactive Playground</span>
          </button>
          <button
            onClick={() => setActiveTab('resources')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'resources'
                ? 'bg-white text-violet-900 shadow-md'
                : 'text-violet-200 hover:text-white hover:bg-white/10'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Resources &amp; Prompts</span>
          </button>
        </div>
      </div>

      {/* TAB 1: CLIENT SETUP & CONFIG */}
      {activeTab === 'config' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-3 shadow-sm">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-violet-500" />
                <span>Select Target Client</span>
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Choose your AI assistant to generate configuration for local stdio or remote SSE connection.
              </p>

              <div className="space-y-2 pt-2">
                {[
                  { id: 'claude', name: 'Claude Desktop', desc: 'macOS & Windows Anthropic App', icon: '🧠' },
                  { id: 'cursor', name: 'Cursor IDE', desc: 'Editor integration via .cursor/mcp.json', icon: '⚡' },
                  { id: 'antigravity', name: 'Antigravity IDE', desc: 'Customization mcp_config.json', icon: '🚀' },
                  { id: 'sse', name: 'Remote / SSE Client', desc: 'Direct streamable HTTP endpoint', icon: '🌐' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setConfigClient(item.id as any)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                      configClient === item.id
                        ? 'bg-violet-50 dark:bg-violet-950/30 border-violet-500/50 shadow-sm'
                        : 'bg-neutral-50 dark:bg-neutral-950/50 border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800/40'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-lg">{item.icon}</span>
                      <div>
                        <div className="text-xs font-semibold text-neutral-900 dark:text-white">{item.name}</div>
                        <div className="text-[11px] text-neutral-500 dark:text-neutral-400">{item.desc}</div>
                      </div>
                    </div>
                    {configClient === item.id && <ChevronRight className="w-4 h-4 text-violet-500" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-3 text-xs text-neutral-700 dark:text-neutral-300 shadow-sm">
              <h4 className="font-semibold text-neutral-900 dark:text-white flex items-center space-x-2">
                <Server className="w-4 h-4 text-emerald-500" />
                <span>Active Server Endpoints</span>
              </h4>
              <div className="space-y-2 font-mono text-[11px]">
                <div className="p-2.5 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                  <span className="text-neutral-400 block text-[10px] uppercase">SSE Stream:</span>
                  <span className="text-emerald-600 dark:text-emerald-400 select-all">
                    {`${import.meta.env.VITE_API_BASE_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:8000')}/mcp/sse`}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                  <span className="text-neutral-400 block text-[10px] uppercase">Stdio Command:</span>
                  <span className="text-violet-600 dark:text-violet-300 select-all">
                    python -m app.mcp.server --transport stdio
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="text-sm font-semibold text-neutral-900 dark:text-white flex items-center space-x-2">
                    <Code2 className="w-4 h-4 text-violet-500" />
                    <span>
                      {configClient === 'claude' && 'claude_desktop_config.json'}
                      {configClient === 'cursor' && '.cursor/mcp.json'}
                      {configClient === 'antigravity' && 'mcp_config.json'}
                      {configClient === 'sse' && 'remote_sse_config.json'}
                    </span>
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                    Paste this into your client configuration file to activate CodeRefactor tools.
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(getClientConfig())}
                  className="px-3 py-1.5 rounded-lg bg-violet-500/10 hover:bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-500/30 text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Config'}</span>
                </button>
              </div>

              <div className="relative rounded-xl overflow-hidden bg-neutral-900 text-neutral-100 border border-neutral-800">
                <pre className="p-4 text-xs font-mono overflow-x-auto leading-relaxed">
                  {getClientConfig()}
                </pre>
              </div>

              <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4 space-y-2">
                <h4 className="text-xs font-semibold text-neutral-900 dark:text-neutral-200">Installation Steps:</h4>
                <ol className="text-xs text-neutral-600 dark:text-neutral-400 space-y-1.5 list-decimal list-inside">
                  {configClient === 'claude' && (
                    <>
                      <li>Open Claude Desktop Settings → Developer → Edit Config.</li>
                      <li>
                        Paste the JSON block into your <code className="text-violet-600 dark:text-violet-300">claude_desktop_config.json</code> file.
                      </li>
                      <li>Restart Claude Desktop. The hammer icon will appear in the input box!</li>
                    </>
                  )}
                  {configClient === 'cursor' && (
                    <>
                      <li>Open Cursor Settings → Features → MCP Servers.</li>
                      <li>
                        Add new server with command <code className="text-violet-600 dark:text-violet-300">python -m app.mcp.server</code> in backend directory.
                      </li>
                      <li>In Cursor Composer or Chat, mention tools to analyze code directly.</li>
                    </>
                  )}
                  {configClient === 'antigravity' && (
                    <>
                      <li>
                        Open <code className="text-violet-600 dark:text-violet-300">mcp_config.json</code> in your customization root.
                      </li>
                      <li>Add the server block and save.</li>
                      <li>Antigravity AI will automatically discover all 7 tools and 5 resources.</li>
                    </>
                  )}
                  {configClient === 'sse' && (
                    <>
                      <li>Ensure FastAPI backend is running on port 8000.</li>
                      <li>
                        Connect your remote client to <code className="text-emerald-600 dark:text-emerald-300">http://localhost:8000/mcp/sse</code>.
                      </li>
                      <li>
                        Messages can be posted to <code className="text-emerald-600 dark:text-emerald-300">http://localhost:8000/mcp/messages</code>.
                      </li>
                    </>
                  )}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE PLAYGROUND */}
      {activeTab === 'playground' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls & Inputs */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-neutral-900 dark:text-white uppercase tracking-wider">
                  Select Tool to Execute
                </label>
                <span className="text-[10px] text-neutral-500 dark:text-neutral-400">{tools.length} Tools Available</span>
              </div>

              <select
                value={selectedTool}
                onChange={(e) => {
                  const next = e.target.value;
                  setSelectedTool(next);
                  setExecResponse(null);
                  setExecDuration(null);
                  if (next === 'analyze_code_snippet') {
                    setToolInputs({
                      file_path: 'app/utils.py',
                      code: 'def execute_command(user_input):\n    return eval(user_input)\n',
                    });
                  } else if (next === 'query_rag_knowledge') {
                    setToolInputs({
                      query: 'SQL injection parameterized queries',
                      top_k: 3,
                      collection: 'all',
                    });
                  } else if (next === 'explain_rule') {
                    setToolInputs({ rule_id: 'SEC001' });
                  } else if (next === 'get_repo_health') {
                    setToolInputs({});
                  } else if (next === 'get_pr_findings' || next === 'get_benchmark_metrics') {
                    setToolInputs({ pr_id: 1 });
                  } else if (next === 'run_review_on_diff') {
                    setToolInputs({
                      diff: '+++ b/app/main.py\n@@ -1,2 +1,3 @@\n def run():\n+    eval(user_data)\n     return True\n',
                    });
                  }
                }}
                className="w-full bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-xl px-3 py-2 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                {tools.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>

              {/* Quick Presets */}
              <div className="space-y-1.5 pt-1">
                <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">Quick Test Presets:</div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => applyPreset('sec001_eval')}
                    className="px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 hover:bg-violet-100 dark:hover:bg-violet-900/30 text-[11px] text-neutral-700 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 transition-colors"
                  >
                    ⚡ SEC001 (eval)
                  </button>
                  <button
                    onClick={() => applyPreset('js_xss')}
                    className="px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 hover:bg-violet-100 dark:hover:bg-violet-900/30 text-[11px] text-neutral-700 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 transition-colors"
                  >
                    🛡️ JS XSS
                  </button>
                  <button
                    onClick={() => applyPreset('bug002_mutable')}
                    className="px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 hover:bg-violet-100 dark:hover:bg-violet-900/30 text-[11px] text-neutral-700 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 transition-colors"
                  >
                    🐛 BUG002 (Default [])
                  </button>
                  <button
                    onClick={() => applyPreset('rag_sql')}
                    className="px-2.5 py-1 rounded-md bg-violet-500/10 hover:bg-violet-500/20 text-[11px] text-violet-700 dark:text-violet-300 border border-violet-500/30 transition-colors"
                  >
                    🧠 RAG: SQL Injection
                  </button>
                  <button
                    onClick={() => applyPreset('explain_rule')}
                    className="px-2.5 py-1 rounded-md bg-indigo-500/10 hover:bg-indigo-500/20 text-[11px] text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 transition-colors"
                  >
                    📖 Explain Rule
                  </button>
                  <button
                    onClick={() => applyPreset('repo_health')}
                    className="px-2.5 py-1 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-[11px] text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 transition-colors"
                  >
                    📊 Repo Health
                  </button>
                </div>
              </div>

              {/* Dynamic Form Inputs */}
              <div className="space-y-3 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                {selectedTool === 'analyze_code_snippet' && (
                  <>
                    <div>
                      <label className="block text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
                        File Path (with extension):
                      </label>
                      <input
                        type="text"
                        value={toolInputs.file_path || ''}
                        onChange={(e) => setToolInputs({ ...toolInputs, file_path: e.target.value })}
                        className="w-full bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-1.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                        placeholder="e.g. app/auth.py"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
                        Code Snippet to Analyze:
                      </label>
                      <textarea
                        rows={6}
                        value={toolInputs.code || ''}
                        onChange={(e) => setToolInputs({ ...toolInputs, code: e.target.value })}
                        className="w-full font-mono bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg p-2.5 text-xs text-neutral-900 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                        placeholder="Paste Python or JavaScript code here..."
                      />
                    </div>
                  </>
                )}

                {selectedTool === 'query_rag_knowledge' && (
                  <>
                    <div>
                      <label className="block text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
                        Natural Language Query:
                      </label>
                      <input
                        type="text"
                        value={toolInputs.query || ''}
                        onChange={(e) => setToolInputs({ ...toolInputs, query: e.target.value })}
                        className="w-full bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-1.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                        placeholder="e.g. dynamic code execution prevention"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
                          Top K Results:
                        </label>
                        <input
                          type="number"
                          value={toolInputs.top_k || 3}
                          onChange={(e) => setToolInputs({ ...toolInputs, top_k: parseInt(e.target.value) || 3 })}
                          className="w-full bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-1.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
                          Collection:
                        </label>
                        <select
                          value={toolInputs.collection || 'all'}
                          onChange={(e) => setToolInputs({ ...toolInputs, collection: e.target.value })}
                          className="w-full bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-1.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                        >
                          <option value="all">All (Rules + History)</option>
                          <option value="rules">Rules Standards Only</option>
                          <option value="history">Historical Fixes Only</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {selectedTool === 'explain_rule' && (
                  <div>
                    <label className="block text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">Rule ID:</label>
                    <input
                      type="text"
                      value={toolInputs.rule_id || 'SEC001'}
                      onChange={(e) => setToolInputs({ ...toolInputs, rule_id: e.target.value.toUpperCase() })}
                      className="w-full uppercase font-mono bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-1.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                      placeholder="e.g. SEC001, BUG002, PERF001"
                    />
                  </div>
                )}

                {selectedTool === 'get_repo_health' && (
                  <div>
                    <label className="block text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
                      Repo ID (optional, leave empty for first repo):
                    </label>
                    <input
                      type="number"
                      value={toolInputs.repo_id || ''}
                      onChange={(e) =>
                        setToolInputs({
                          ...toolInputs,
                          repo_id: e.target.value ? parseInt(e.target.value) : undefined,
                        })
                      }
                      className="w-full bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-1.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                      placeholder="e.g. 1"
                    />
                  </div>
                )}

                {(selectedTool === 'get_pr_findings' || selectedTool === 'get_benchmark_metrics') && (
                  <div>
                    <label className="block text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
                      Pull Request ID:
                    </label>
                    <input
                      type="number"
                      value={toolInputs.pr_id || 1}
                      onChange={(e) => setToolInputs({ ...toolInputs, pr_id: parseInt(e.target.value) || 1 })}
                      className="w-full bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-1.5 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                )}

                {selectedTool === 'run_review_on_diff' && (
                  <div>
                    <label className="block text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
                      Git Diff Content:
                    </label>
                    <textarea
                      rows={6}
                      value={
                        toolInputs.diff ||
                        '+++ b/app/main.py\n@@ -1,2 +1,3 @@\n def run():\n+    eval(user_data)\n     return True\n'
                      }
                      onChange={(e) => setToolInputs({ ...toolInputs, diff: e.target.value })}
                      className="w-full font-mono bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg p-2.5 text-xs text-neutral-900 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                )}

                {/* Execute Button */}
                <button
                  onClick={handleExecuteTool}
                  disabled={executing}
                  className="w-full mt-4 py-2.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-semibold text-xs shadow-md disabled:opacity-50 flex items-center justify-center space-x-2 transition-all"
                >
                  {executing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Executing via MCP...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Run Tool via MCP</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Results Viewer (LogsViewer inspired inspector) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 min-h-[460px] flex flex-col shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
                <div className="flex items-center space-x-3">
                  {execResponse && (
                    execResponse.success ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                    )
                  )}
                  <h3 className="text-xs font-semibold text-neutral-900 dark:text-white uppercase tracking-wider">
                    MCP Execution Response
                  </h3>
                  {execDuration !== null && (
                    <span className="text-[11px] px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-emerald-600 dark:text-emerald-400 font-mono">
                      {execDuration}ms
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg p-1 border border-neutral-200 dark:border-neutral-700">
                  <button
                    onClick={() => setActiveResultView('visual')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                      activeResultView === 'visual'
                        ? 'bg-white dark:bg-neutral-900 text-violet-600 dark:text-violet-400 shadow-sm'
                        : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                    }`}
                  >
                    Visual
                  </button>
                  <button
                    onClick={() => setActiveResultView('raw')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                      activeResultView === 'raw'
                        ? 'bg-white dark:bg-neutral-900 text-violet-600 dark:text-violet-400 shadow-sm'
                        : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                    }`}
                  >
                    Raw JSON
                  </button>
                </div>
              </div>

              <div className="flex-1 pt-4">
                {!execResponse && !executing && (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 text-neutral-400">
                    <Play className="w-8 h-8 mb-2 stroke-1 text-neutral-400" />
                    <p className="text-xs">Select parameters and click "Run Tool via MCP" to view real-time output.</p>
                  </div>
                )}

                {executing && (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
                    <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">Processing MCP JSON-RPC call...</p>
                  </div>
                )}

                {execResponse && activeResultView === 'raw' && (
                  <div className="relative rounded-xl overflow-hidden bg-neutral-900 border border-neutral-800 h-full">
                    <pre className="p-4 text-xs font-mono text-emerald-300 overflow-auto max-h-[400px]">
                      {JSON.stringify(execResponse.result, null, 2)}
                    </pre>
                  </div>
                )}

                {execResponse && activeResultView === 'visual' && (
                  <div className="space-y-4">
                    {/* Findings List View */}
                    {Array.isArray(execResponse.result) && execResponse.result.length > 0 && (
                      <div className="space-y-3">
                        <div className="text-xs text-neutral-700 dark:text-neutral-300 font-semibold flex items-center justify-between">
                          <span>Flagged Findings ({execResponse.result.length})</span>
                          <span className="text-[11px] text-rose-600 dark:text-rose-400">
                            Security / Quality Issues Detected
                          </span>
                        </div>
                        {execResponse.result.map((item: any, i: number) => (
                          <div
                            key={i}
                            className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-3.5 space-y-2 border-l-4 border-l-rose-500"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                                  {item.rule_id}
                                </span>
                                <span className="text-xs text-neutral-900 dark:text-white font-medium">
                                  {item.file_path}:{item.line_number}
                                </span>
                              </div>
                              <span className="text-[10px] uppercase font-bold text-rose-600 dark:text-rose-400 tracking-wider">
                                {item.severity}
                              </span>
                            </div>
                            <p className="text-xs text-neutral-700 dark:text-neutral-300">{item.message}</p>
                            {item.code_snippet && (
                              <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded p-2 text-xs font-mono text-rose-700 dark:text-rose-200">
                                {item.code_snippet}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Clean Code (0 Findings) View */}
                    {Array.isArray(execResponse.result) && execResponse.result.length === 0 && (
                      <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/30 rounded-xl p-4 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
                        <span>No issues detected — code passed all static AST security &amp; quality checks.</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 font-bold uppercase text-[10px]">
                          Clean
                        </span>
                      </div>
                    )}

                    {/* Single Object View */}
                    {!Array.isArray(execResponse.result) && execResponse.result && (
                      <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 space-y-3">
                        {execResponse.result.error && (
                          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
                            {execResponse.result.error}
                          </div>
                        )}

                        {execResponse.result.summary !== undefined && (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-bold text-neutral-900 dark:text-white">
                                AI Diff Review Result
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/15 text-amber-700 dark:text-amber-300">
                                Risk: {execResponse.result.risk_level || 'medium'}
                              </span>
                            </div>
                            <div className="text-xs text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap">
                              {execResponse.result.summary}
                            </div>
                            {Array.isArray(execResponse.result.inline_suggestions) &&
                              execResponse.result.inline_suggestions.length > 0 && (
                                <div className="space-y-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                                  <span className="text-[11px] font-semibold text-violet-700 dark:text-violet-300">
                                    Inline Suggestions ({execResponse.result.inline_suggestions.length})
                                  </span>
                                  {execResponse.result.inline_suggestions.map((s: any, idx: number) => (
                                    <div
                                      key={idx}
                                      className="p-2.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs space-y-1"
                                    >
                                      <div className="font-mono text-violet-700 dark:text-violet-300">
                                        {s.file_path}:{s.line_number} ({s.rule_id || 'AI'})
                                      </div>
                                      <p className="text-neutral-700 dark:text-neutral-300">{s.explanation}</p>
                                      {s.suggested_code && (
                                        <pre className="bg-neutral-900 p-2 rounded text-[11px] font-mono text-emerald-300 overflow-x-auto">
                                          {s.suggested_code}
                                        </pre>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                          </div>
                        )}

                        {execResponse.result.findings && (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-bold text-neutral-900 dark:text-white">
                                PR #{execResponse.result.pr_number}: {execResponse.result.title}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-violet-500/15 text-violet-700 dark:text-violet-300">
                                {execResponse.result.findings_count} Findings
                              </span>
                            </div>
                            {execResponse.result.findings.map((f: any, idx: number) => (
                              <div
                                key={idx}
                                className="p-2.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs space-y-1"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-rose-600 dark:text-rose-300 font-bold">
                                    {f.rule_id} • {f.file_path}:{f.line_number}
                                  </span>
                                  <span className="text-[10px] uppercase text-neutral-500">{f.severity}</span>
                                </div>
                                <p className="text-neutral-700 dark:text-neutral-300">{f.message}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {execResponse.result.pr_latency_ms !== undefined && (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-bold text-neutral-900 dark:text-white">
                                Benchmark Metrics (PR #{execResponse.result.pr_id})
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                {execResponse.result.summary_verdict}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                              <div className="p-2 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                                <div className="text-violet-600 dark:text-violet-400 font-bold">
                                  {execResponse.result.pr_latency_ms} ms
                                </div>
                                <div className="text-[10px] text-neutral-500">PR Latency</div>
                              </div>
                              <div className="p-2 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                                <div className="text-neutral-800 dark:text-neutral-300 font-bold">
                                  {execResponse.result.base_latency_ms} ms
                                </div>
                                <div className="text-[10px] text-neutral-500">Base Latency</div>
                              </div>
                              <div className="p-2 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                                <div className="text-indigo-600 dark:text-indigo-400 font-bold">
                                  {execResponse.result.pr_memory_mb} MB
                                </div>
                                <div className="text-[10px] text-neutral-500">PR Memory</div>
                              </div>
                              <div className="p-2 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                                <div className="text-emerald-600 dark:text-emerald-400 font-bold">
                                  {execResponse.result.latency_change_pct}%
                                </div>
                                <div className="text-[10px] text-neutral-500">Delta</div>
                              </div>
                            </div>
                          </div>
                        )}

                        {execResponse.result.rule_id && (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-bold text-neutral-900 dark:text-white">
                                [{execResponse.result.rule_id}] {execResponse.result.title}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-500/15 text-rose-700 dark:text-rose-300">
                                {execResponse.result.severity}
                              </span>
                            </div>
                            <p className="text-xs text-neutral-700 dark:text-neutral-300">
                              {execResponse.result.description}
                            </p>
                            <div className="border-t border-neutral-200 dark:border-neutral-800 pt-2 space-y-2 text-xs">
                              <div>
                                <span className="text-emerald-600 dark:text-emerald-400 font-semibold block mb-1">
                                  Recommended Fix:
                                </span>
                                <p className="text-neutral-700 dark:text-neutral-300">
                                  {execResponse.result.remediation}
                                </p>
                              </div>
                              {execResponse.result.example_bad && (
                                <div>
                                  <span className="text-rose-600 dark:text-rose-400 font-semibold block mb-0.5">
                                    Bad Example:
                                  </span>
                                  <pre className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 p-2 rounded text-[11px] font-mono text-rose-800 dark:text-rose-200 overflow-x-auto">
                                    {execResponse.result.example_bad}
                                  </pre>
                                </div>
                              )}
                              {execResponse.result.example_good && (
                                <div>
                                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold block mb-0.5">
                                    Good Example:
                                  </span>
                                  <pre className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 p-2 rounded text-[11px] font-mono text-emerald-800 dark:text-emerald-200 overflow-x-auto">
                                    {execResponse.result.example_good}
                                  </pre>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {execResponse.result.health_score !== undefined && (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-bold text-neutral-900 dark:text-white">
                                {execResponse.result.repo_name}
                              </span>
                              <div className="flex items-center space-x-2">
                                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                                  {execResponse.result.health_score}
                                </span>
                                <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                  Grade {execResponse.result.rating}
                                </span>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                              <div className="p-2 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                                <div className="text-rose-600 dark:text-rose-400 font-bold">
                                  {execResponse.result.open_findings_by_severity?.critical || 0}
                                </div>
                                <div className="text-[10px] text-neutral-500">Critical</div>
                              </div>
                              <div className="p-2 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                                <div className="text-amber-600 dark:text-amber-400 font-bold">
                                  {execResponse.result.open_findings_by_severity?.high || 0}
                                </div>
                                <div className="text-[10px] text-neutral-500">High</div>
                              </div>
                              <div className="p-2 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                                <div className="text-violet-600 dark:text-violet-400 font-bold">
                                  {execResponse.result.open_findings_by_severity?.medium || 0}
                                </div>
                                <div className="text-[10px] text-neutral-500">Medium</div>
                              </div>
                              <div className="p-2 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                                <div className="text-neutral-700 dark:text-neutral-300 font-bold">
                                  {execResponse.result.open_findings_by_severity?.low || 0}
                                </div>
                                <div className="text-[10px] text-neutral-500">Low</div>
                              </div>
                            </div>
                          </div>
                        )}

                        {execResponse.result.rules && (
                          <div className="space-y-3">
                            <span className="text-xs font-semibold text-violet-600 dark:text-violet-400">
                              Retrieved Vector Standards ({execResponse.result.rules.length})
                            </span>
                            {execResponse.result.rules.map((r: any, idx: number) => (
                              <div
                                key={idx}
                                className="p-3 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs space-y-1"
                              >
                                <span className="font-semibold text-neutral-900 dark:text-white">{r.id}</span>
                                <pre className="text-[11px] text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap font-sans">
                                  {r.document}
                                </pre>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RESOURCES & PROMPTS */}
      {activeTab === 'resources' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-4 shadow-sm">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white flex items-center space-x-2">
              <Database className="w-4 h-4 text-violet-500" />
              <span>Registered MCP Resources ({resources.length})</span>
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              URIs that external AI agents can read as persistent context without running executable code.
            </p>

            <div className="space-y-2.5">
              {resources.map((res, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <span className="text-xs font-mono font-semibold text-violet-700 dark:text-violet-300 select-all break-all">
                      {res.uri}
                    </span>
                    <span className="block text-[11px] text-neutral-500 dark:text-neutral-400">
                      {res.type === 'static' ? 'Static Resource' : 'Parameterized Template'}
                    </span>
                  </div>
                  {res.type === 'static' && (
                    <button
                      onClick={() => handleReadResource(res.uri)}
                      className="px-2.5 py-1 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 text-violet-700 dark:text-violet-300 text-xs font-medium border border-violet-500/30 transition-colors shrink-0"
                    >
                      Read
                    </button>
                  )}
                </div>
              ))}
            </div>

            {readingResource && (
              <div className="mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Preview: {readingResource}
                  </span>
                  <button
                    onClick={() => {
                      setReadingResource(null);
                      setResourceContent(null);
                    }}
                    className="text-[11px] text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-300"
                  >
                    Close
                  </button>
                </div>
                <pre className="bg-neutral-900 p-3 rounded-lg border border-neutral-800 text-xs font-mono text-emerald-300 max-h-48 overflow-auto">
                  {JSON.stringify(resourceContent, null, 2)}
                </pre>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-4 shadow-sm">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <span>MCP Prompt Templates ({prompts.length})</span>
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Pre-engineered workflows that AI agents can trigger to invoke specialized reviews and audits.
            </p>

            <div className="space-y-3">
              {prompts.map((p, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-300 font-mono">{p.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-500/20">
                      {p.arguments.length} Arguments
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400">{p.description}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {p.arguments.map((arg, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800 font-mono"
                      >
                        {arg.name} {arg.required ? '*' : ''}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
