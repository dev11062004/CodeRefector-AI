import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Footer: React.FC = () => {
  const { user } = useAuth();

  return (
    <footer className="border-t border-border mt-24 bg-background">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1">
            <h3 className="text-xl font-bold text-foreground mb-4">
              CodeRefactor AI
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Automated AST static analysis, RAG vector memory, sandboxed benchmarks, and MCP tooling for modern pull requests.
            </p>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">
              {user ? 'Workspace' : 'Product'}
            </h4>
            <ul className="space-y-2">
              {user ? (
                <>
                  <li>
                    <Link
                      to="/dashboard"
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Repositories
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/rag"
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Knowledge Base (RAG)
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/mcp"
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      MCP Hub &amp; Playground
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <a
                      href="#features"
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Features
                    </a>
                  </li>
                  <li>
                    <a
                      href="#architecture"
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Architecture
                    </a>
                  </li>
                  <li>
                    <a
                      href="#deployment"
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Deployment
                    </a>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">
              Platform
            </h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="#stacks"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Supported Stacks
                </a>
              </li>
              <li>
                <a
                  href="#rules-marquee"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  AST Rule Engine
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Contributors */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">
              Contributors
            </h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://github.com/dev11062004/CodeRefector-AI"
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  GitHub Repository
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/dev11062004"
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Dev Dadhania
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Yug23IT013"
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Yug Buha
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground text-center">
            © {new Date().getFullYear()} CodeRefactor AI. Automated PR Review, AST Analysis, RAG &amp; MCP Platform.
          </p>
        </div>
      </div>
    </footer>
  );
};
