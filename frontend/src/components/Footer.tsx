import React from 'react';
import { Link } from 'react-router-dom';
import { GitPullRequest } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Footer: React.FC = () => {
  const { user } = useAuth();

  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800 mt-20 bg-neutral-50/50 dark:bg-neutral-950/50">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2.5 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/20">
                <GitPullRequest className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-neutral-900 dark:text-white tracking-tight">
                CodeRefactor AI
              </span>
            </div>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-sm leading-relaxed">
              Automated PR review, AST static analysis, RAG vector knowledge grounding, and sandboxed performance benchmarking for engineering teams.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-neutral-900 dark:text-white mb-3">Navigation</h4>
            <ul className="space-y-2 text-sm text-neutral-600 dark:text-neutral-400">
              {user ? (
                <>
                  <li>
                    <Link to="/dashboard" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                      Repositories
                    </Link>
                  </li>
                  <li>
                    <Link to="/rag" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                      Knowledge Base (RAG)
                    </Link>
                  </li>
                  <li>
                    <Link to="/mcp" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                      MCP Hub & Playground
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <a href="#deck" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                      Live Review Deck
                    </a>
                  </li>
                  <li>
                    <a href="#features" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                      Features
                    </a>
                  </li>
                  <li>
                    <a href="#architecture" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                      How It Works
                    </a>
                  </li>
                  <li>
                    <a href="#faq" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                      FAQ
                    </a>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Integrations */}
          <div>
            <h4 className="text-sm font-semibold text-neutral-900 dark:text-white mb-3">Integrations</h4>
            <ul className="space-y-2 text-neutral-600 dark:text-neutral-400 font-mono text-xs">
              <li>• Model Context Protocol (MCP)</li>
              <li>• Groq Cloud AI (GPT-OSS-120B)</li>
              <li>• Python &amp; JS/TS AST (@babel)</li>
              <li>• RAG Vector Knowledge Store</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between text-xs text-neutral-500 gap-4">
          <p>© {new Date().getFullYear()} CodeRefactor AI. Powered by Model Context Protocol.</p>
          <p>Built with React, FastAPI &amp; ChatDeck design system.</p>
        </div>
      </div>
    </footer>
  );
};
