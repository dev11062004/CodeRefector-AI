import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AnimatedThemeToggler } from '../components/ui/AnimatedThemeToggler';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { LandingPage } from '../pages/LandingPage';
import { RepoListPage } from '../pages/RepoListPage';
import { PRListPage } from '../pages/PRListPage';
import { PRDetailPage } from '../pages/PRDetailPage';
import { RAGQueryPage } from '../pages/RAGQueryPage';
import { MCPHubPage } from '../pages/MCPHubPage';
import * as AuthModule from '../context/AuthContext';
import { api } from '../services/api';
import { ragApi } from '../services/ragApi';
import { mcpApi } from '../services/mcpApi';

vi.mock('../services/api', () => ({
  api: {
    getRepositories: vi.fn(),
    getRepositoryStats: vi.fn(),
    getPullRequests: vi.fn(),
    syncRepositoryPRs: vi.fn(),
    getPullRequest: vi.fn(),
    triggerReReview: vi.fn(),
    getAutoMergeStatus: vi.fn(),
    toggleAutoMerge: vi.fn(),
    forceMergePR: vi.fn(),
    getGlobalAnalytics: vi.fn(),
    getRepoTrends: vi.fn(),
    getPRBenchmarks: vi.fn(),
    runPRBenchmark: vi.fn(),
    getRepoBenchmarkTrends: vi.fn(),
    getGitHubAuthUrl: vi.fn(),
    demoLogin: vi.fn(),
    getCurrentUser: vi.fn(),
    getUserGitHubRepos: vi.fn(),
    trackRepository: vi.fn(),
  },
}));

vi.mock('../services/ragApi', () => ({
  ragApi: {
    getStatus: vi.fn(),
    query: vi.fn(),
    getRules: vi.fn(),
    getRuleDetail: vi.fn(),
    getSimilarFindings: vi.fn(),
    reindex: vi.fn(),
  },
}));

vi.mock('../services/mcpApi', () => ({
  mcpApi: {
    getStatus: vi.fn(),
    getTools: vi.fn(),
    getResources: vi.fn(),
    getPrompts: vi.fn(),
    executeTool: vi.fn(),
    readResource: vi.fn(),
    generatePrompt: vi.fn(),
  },
}));

const mockUser = {
  id: 1,
  github_id: 999,
  username: 'demo-developer',
  name: 'Demo Developer',
  avatar_url: null,
  has_github_token: false,
  tracked_repos_count: 1,
};

const createMockStorage = () => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => {
      store[key] = String(value);
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
};

describe('ChatDeck v1.0.0 Naked UI/UX Integration Suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.documentElement.classList.remove('dark');
    const storage = createMockStorage();
    Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true, writable: true });
    Object.defineProperty(window, 'localStorage', { value: storage, configurable: true, writable: true });
  });

  it('toggles light and dark theme class and persists to localStorage', () => {
    render(<AnimatedThemeToggler />);
    const btn = screen.getByRole('button', { name: /Toggle theme/i });

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    fireEvent.click(btn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('theme')).toBe('dark');

    fireEvent.click(btn);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('theme')).toBe('light');
  });

  it('renders ChatDeck LandingPage sections, HeroVideoDialog modal, Deployment toggle, and FAQ Accordion', () => {
    const loginDemo = vi.fn().mockResolvedValue(undefined);
    const loginWithGitHub = vi.fn().mockResolvedValue(undefined);
    vi.spyOn(AuthModule, 'useAuth').mockReturnValue({
      user: null,
      loading: false,
      loginWithGitHub,
      loginDemo,
      logout: vi.fn(),
      refreshUser: vi.fn(),
    });

    render(
      <MemoryRouter>
        <Navbar />
        <LandingPage />
        <Footer />
      </MemoryRouter>
    );

    // Hero
    expect(screen.getByText(/Automated AI Code Reviews for GitHub PRs/i)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /Try Instant Demo/i })[0]);
    expect(loginDemo).toHaveBeenCalled();

    // Open interactive HeroVideoDialog modal
    fireEvent.click(screen.getByRole('button', { name: /Inspect interactive CodeRefactor PR deck/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Interact with tabs inside dialog
    fireEvent.click(screen.getByRole('tab', { name: /AST Rules \(13\)/i }));
    expect(screen.getAllByText(/SEC001–SEC004/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('tab', { name: /Benchmarks/i }));
    expect(screen.getAllByText(/AST Latency/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('tab', { name: /MCP Specs/i }));
    expect(screen.getAllByText(/7 Executable Tools/i).length).toBeGreaterThan(0);

    // Close preview dialog
    fireEvent.click(screen.getByRole('button', { name: /Close preview/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // LogoCarousel, Features, Architecture, RulesMarquee, DeploymentPlans sections
    expect(screen.getByText(/Why Choose CodeRefactor AI\?/i)).toBeInTheDocument();
    expect(screen.getByText(/Automated Review Pipeline/i)).toBeInTheDocument();
    expect(screen.getByText(/Built-In Static Rules & Checks/i)).toBeInTheDocument();
    expect(screen.getByText(/Run Live or Self-Host Free/i)).toBeInTheDocument();

    // Deployment ToggleGroup switching
    fireEvent.click(screen.getByRole('tab', { name: /Self-Hosted Stack/i }));
    expect(screen.getByText(/Docker \+ EC2 Free Tier script/i)).toBeInTheDocument();

    // FAQ Accordion toggle
    fireEvent.click(
      screen.getByRole('button', {
        name: /Can recruiters or professors test everything without configuring GitHub OAuth\?/i,
      })
    );
    expect(screen.getByText(/Click "Try Instant Demo" to sign in immediately/i)).toBeInTheDocument();

    // Navbar mobile menu toggle
    fireEvent.click(screen.getByRole('button', { name: /Open Menu/i }));
    expect(screen.getByRole('button', { name: /Close Menu/i })).toBeInTheDocument();
  });

  it('renders RepoListPage repositories and switches to Analytics tab via ToggleGroup', async () => {
    vi.spyOn(AuthModule, 'useAuth').mockReturnValue({
      user: mockUser,
      loading: false,
      loginWithGitHub: vi.fn(),
      loginDemo: vi.fn(),
      logout: vi.fn(),
      refreshUser: vi.fn(),
    });

    vi.mocked(api.getRepositories).mockResolvedValue([
      {
        id: 3,
        github_repo_id: 103,
        full_name: 'dev11062004/dev',
        default_branch: 'main',
        created_at: '2026-11-26T00:00:00Z',
        total_prs: 2,
        open_prs: 1,
        latest_pr_number: 45,
        latest_activity: '2026-11-26T10:00:00Z',
      },
    ]);
    vi.mocked(api.getUserGitHubRepos).mockResolvedValue([]);
    vi.mocked(api.getGlobalAnalytics).mockResolvedValue({
      total_repositories: 1,
      total_prs_analyzed: 2,
      total_findings: 1,
      severity_breakdown: { critical: 1, high: 0, medium: 0, low: 0 },
      category_breakdown: { security: 1 },
      health_score: { score: 85, rating: 'B', label: 'Good', critical_penalty: 15, high_penalty: 0, medium_penalty: 0, low_penalty: 0 },
      top_rules: [{ rule_id: 'SEC001', count: 1 }],
    });
    vi.mocked(api.getRepoTrends).mockResolvedValue({
      repo_id: 3,
      repo_name: 'dev11062004/dev',
      total_prs: 1,
      total_findings: 1,
      health_score: { score: 85, rating: 'B', label: 'Good', critical_penalty: 15, high_penalty: 0, medium_penalty: 0, low_penalty: 0 },
      severity_totals: { critical: 1, high: 0, medium: 0, low: 0 },
      category_totals: { security: 1 },
      trends: [
        {
          pr_id: 4,
          pr_number: 45,
          title: 'Fix chart rendering',
          author: 'dev11062004',
          date: '2026-11-26',
          timestamp: null,
          status: 'reviewed',
          findings_count: 1,
          critical: 1,
          high: 0,
          medium: 0,
          low: 0,
          health_score: 85,
        },
      ],
    });
    vi.mocked(api.getRepoBenchmarkTrends).mockResolvedValue({
      repo_id: 3,
      repo_name: 'dev11062004/dev',
      total_benchmarked_prs: 0,
      benchmark_trends: [],
    });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Navbar />
        <RepoListPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('dev11062004/dev')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Quality Trends & Benchmark Analytics/i }));
    expect(await screen.findByText(/dev11062004\/dev Health Score/i)).toBeInTheDocument();
    expect(screen.getByText(/Category Distribution/i)).toBeInTheDocument();
  });

  it('renders PRListPage and PRDetailPage with severity filters and benchmark tab', async () => {
    vi.mocked(api.getPullRequests).mockResolvedValue([
      {
        id: 4,
        repo_id: 3,
        repo_name: 'dev11062004/dev',
        pr_number: 45,
        title: 'Add webhook verification',
        author: 'dev11062004',
        head_sha: 'abcdef123456',
        base_sha: '123456abcdef',
        status: 'open',
        html_url: null,
        created_at: null,
        updated_at: '2026-11-26T12:00:00Z',
        latest_review_status: 'completed',
        findings_count: 1,
        critical_count: 1,
      },
    ]);
    vi.mocked(api.getRepositoryStats).mockResolvedValue({
      repo_id: 3,
      repo_name: 'dev11062004/dev',
      total_findings: 1,
      by_severity: { critical: 1, high: 0, medium: 0, low: 0 },
      by_category: { security: 1 },
    });

    render(
      <MemoryRouter initialEntries={['/repos/3/pulls']}>
        <Routes>
          <Route path="/repos/:repoId/pulls" element={<PRListPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('Add webhook verification')).toBeInTheDocument();

    vi.mocked(api.getPullRequest).mockResolvedValue({
      id: 4,
      repo_id: 3,
      repo_name: 'dev11062004/dev',
      pr_number: 45,
      title: 'Add webhook verification',
      author: 'dev11062004',
      head_sha: 'abcdef123456',
      base_sha: '123456abcdef',
      status: 'open',
      html_url: 'https://github.com/dev11062004/dev/pull/45',
      created_at: null,
      latest_review: {
        id: 1,
        commit_sha: 'abcdef123456',
        status: 'completed',
        ai_summary: 'Critical eval detected.',
        error_message: null,
        started_at: null,
        completed_at: '2026-11-26T12:00:00Z',
      },
      findings: [
        {
          id: 10,
          file_path: 'app/webhook.py',
          line_number: 18,
          rule_id: 'SEC001',
          severity: 'critical',
          category: 'security',
          message: 'Avoid eval()',
          ai_suggestion: 'json.loads(payload)',
        },
        {
          id: 11,
          file_path: 'app/utils.py',
          line_number: 7,
          rule_id: 'BUG003',
          severity: 'low',
          category: 'bug_risk',
          message: 'Use is None',
          ai_suggestion: null,
        },
      ],
      total_reviews: 1,
      auto_merge_gate: {
        pr_id: 4,
        pr_number: 45,
        title: 'Add webhook verification',
        status: 'open',
        auto_merge_enabled: true,
        is_eligible: false,
        is_clean: false,
        severities: { critical: 1, high: 0, medium: 0, low: 1, total: 2 },
        blocking_reasons: ['1 critical finding pending'],
        merged_at: null,
        merged_by: null,
        merge_commit_sha: null,
      },
    });
    vi.mocked(api.getPRBenchmarks).mockRejectedValue(new Error('Not found'));

    render(
      <MemoryRouter initialEntries={['/pulls/4']}>
        <Routes>
          <Route path="/pulls/:prId" element={<PRDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('AI Executive Summary')).toBeInTheDocument();
    expect(screen.getByText('SEC001')).toBeInTheDocument();
    expect(screen.getByText('BUG003')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Crit \(1\)/i }));
    expect(screen.getByText('SEC001')).toBeInTheDocument();
    expect(screen.queryByText('BUG003')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Sandboxed Benchmarks & Memory/i }));
    expect(await screen.findByText('No Benchmark Telemetry Yet')).toBeInTheDocument();
  });

  it('renders RAGQueryPage and executes semantic search and reindex banner', async () => {
    vi.mocked(ragApi.getStatus).mockResolvedValue({
      status: 'ok',
      data: { backend: 'tfidf', rule_knowledge_count: 13, historical_findings_count: 4, storage_path: './rag', rag_enabled: true },
    });
    vi.mocked(ragApi.getRules).mockResolvedValue([
      {
        rule_id: 'SEC001',
        title: 'Dangerous Dynamic Code Execution',
        category: 'security',
        severity: 'critical',
        description: 'eval() allows RCE',
        remediation: 'Use json.loads',
        example_bad: 'eval(x)',
        example_good: 'json.loads(x)',
      },
    ]);
    vi.mocked(ragApi.query).mockResolvedValue({
      query: 'SQL injection',
      collection_type: 'all',
      results: {
        query: 'SQL injection',
        rules: [
          {
            id: 'SEC003',
            document: 'Use parameterized SQL queries',
            metadata: { rule_id: 'SEC003', title: 'SQL Injection' },
            similarity: 0.92,
            distance: 0.08,
          },
        ],
        historical_findings: [],
      },
    });
    vi.mocked(ragApi.reindex).mockResolvedValue({
      message: 'Reindexed',
      rules_indexed: 13,
      findings_indexed: 5,
      stats: { backend: 'tfidf', rule_knowledge_count: 13, historical_findings_count: 5, storage_path: './rag', rag_enabled: true },
    });

    render(
      <MemoryRouter>
        <RAGQueryPage />
      </MemoryRouter>
    );

    expect(await screen.findByText(/Rule Knowledge Catalog \(1\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /SQL injection parameterized query fixes/i }));
    expect(await screen.findByText('Matched Rule Specifications (1)')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Sync Vector Store/i }));
    expect(await screen.findByText(/Knowledge base updated! 13 rules and 5 historical findings indexed/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Rule Knowledge Catalog/i }));
    expect(screen.getByText('Dangerous Dynamic Code Execution')).toBeInTheDocument();
  });

  it('renders MCPHubPage tabs, config switcher, and executes interactive playground tool', async () => {
    vi.mocked(mcpApi.getStatus).mockResolvedValue({
      status: 'healthy',
      service: 'coderefactor-mcp',
      version: '1.0.0',
      protocol_version: '2024-11-05',
      transports: {
        stdio: { available: true, client_examples: ['claude'] },
        sse: { available: true, endpoint: '/mcp/sse', client_examples: ['remote'] },
      },
      inventory: { tools_count: 7, resources_count: 5, prompts_count: 3 },
    });
    vi.mocked(mcpApi.getTools).mockResolvedValue([
      { name: 'analyze_code_snippet', description: 'Analyze AST', input_schema: {} },
    ]);
    vi.mocked(mcpApi.getResources).mockResolvedValue([
      { type: 'static', name: 'rules', uri: 'coderefactor://rules', description: 'AST rules' },
    ]);
    vi.mocked(mcpApi.getPrompts).mockResolvedValue([
      { name: 'security_audit', description: 'Audit code', arguments: [{ name: 'diff', required: true }] },
    ]);
    vi.mocked(mcpApi.executeTool).mockResolvedValue({
      success: true,
      tool_name: 'analyze_code_snippet',
      arguments: { file_path: 'app/utils.py', code: 'eval(x)' },
      raw_text: '[]',
      result: [
        {
          rule_id: 'SEC001',
          file_path: 'app/utils.py',
          line_number: 2,
          severity: 'critical',
          message: 'eval() detected',
          code_snippet: 'eval(user_input)',
        },
      ],
    });
    vi.mocked(mcpApi.readResource).mockResolvedValue({
      uri: 'coderefactor://rules',
      mime_type: 'application/json',
      data: { total: 13 },
    });

    render(
      <MemoryRouter>
        <MCPHubPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Model Context Protocol (MCP) Hub')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Cursor IDE/i }));
    expect(screen.getByText('.cursor/mcp.json')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Interactive Playground/i }));
    fireEvent.click(screen.getByRole('button', { name: /Run Tool via MCP/i }));

    await waitFor(() => {
      expect(screen.getByText('Flagged Findings (1)')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Raw JSON/i }));
    expect(screen.getByText(/"rule_id": "SEC001"/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Resources & Prompts/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Read$/i }));
    expect(await screen.findByText(/Preview: coderefactor:\/\/rules/i)).toBeInTheDocument();
  });
});
