import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FolderGit2,
  BrainCircuit,
  Cpu,
  Plus,
  LogOut,
  User as UserIcon,
  ChevronDown,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TrackRepoModal } from './TrackRepoModal';
import { Button } from './ui/Button';
import { AnimatedThemeToggler } from './ui/AnimatedThemeToggler';
import { cn } from '../lib/utils';

export const Navbar: React.FC = () => {
  const { user, loginWithGitHub, logout } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  const isDashboardActive =
    location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/repos') ||
    location.pathname.startsWith('/pulls');
  const isRagActive = location.pathname.startsWith('/rag');
  const isMcpActive = location.pathname.startsWith('/mcp');

  const landingNavItems = [
    { name: 'Features', href: '#features' },
    { name: 'Architecture', href: '#architecture' },
    { name: 'Rules', href: '#rules-marquee' },
    { name: 'Setup', href: '#deployment' },
    { name: 'FAQ', href: '#faq' },
  ];

  return (
    <>
      <nav data-state={mobileMenuOpen ? 'active' : 'closed'} className="fixed z-40 w-full px-2 top-0">
        <div
          className={cn(
            'mx-auto mt-2 max-w-6xl px-4 sm:px-6 transition-all duration-300 lg:px-10',
            isScrolled &&
              'bg-background/80 max-w-4xl rounded-full border border-border backdrop-blur-lg shadow-sm lg:px-6'
          )}
        >
          <div className="relative flex items-center justify-between gap-4 py-2 lg:py-2.5">
            {/* Brand Logo */}
            <Link to="/" aria-label="CodeRefactor AI Home" className="flex items-center space-x-2.5 shrink-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              </div>
              <span className="text-lg font-semibold text-foreground tracking-tight">
                CodeRefactor
              </span>
            </Link>

            {/* Center Nav Links */}
            {user ? (
              <div className="hidden lg:flex items-center space-x-1">
                <Link
                  to="/dashboard"
                  className={cn(
                    'px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5',
                    isDashboardActive
                      ? 'bg-secondary text-foreground font-semibold border border-border'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <FolderGit2 className="w-3.5 h-3.5" />
                  <span>Repositories</span>
                </Link>

                <Link
                  to="/rag"
                  className={cn(
                    'px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5',
                    isRagActive
                      ? 'bg-secondary text-foreground font-semibold border border-border'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <BrainCircuit className="w-3.5 h-3.5" />
                  <span>Knowledge Base</span>
                </Link>

                <Link
                  to="/mcp"
                  className={cn(
                    'px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5',
                    isMcpActive
                      ? 'bg-secondary text-foreground font-semibold border border-border'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>MCP Hub</span>
                </Link>
              </div>
            ) : (
              <div className="hidden lg:block">
                <ul className="flex gap-8 text-sm">
                  {landingNavItems.map((item) => (
                    <li key={item.name}>
                      <a
                        href={item.href}
                        className="text-muted-foreground hover:text-foreground text-sm font-medium block duration-150 transition-colors"
                      >
                        <span>{item.name}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Right Controls */}
            <div className="flex items-center gap-2 sm:gap-3">
              <AnimatedThemeToggler className="p-2 rounded-full hover:bg-muted text-foreground transition-colors cursor-pointer" />

              {user ? (
                <>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setModalOpen(true)}
                    className="rounded-full h-8 px-3.5 text-xs font-semibold hidden sm:inline-flex"
                    icon={<Plus className="w-3.5 h-3.5" />}
                  >
                    Track Repo
                  </Button>

                  <div className="relative" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                      className="flex items-center space-x-2 p-1 pr-2.5 rounded-full bg-secondary hover:bg-muted border border-border transition-colors cursor-pointer"
                    >
                      {user.avatar_url ? (
                        <img
                          src={user.avatar_url}
                          alt={user.username}
                          className="w-6 h-6 rounded-full object-cover border border-border"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-background flex items-center justify-center text-foreground border border-border">
                          <UserIcon className="w-3.5 h-3.5" />
                        </div>
                      )}
                      <span className="text-xs font-semibold text-foreground hidden sm:inline">
                        @{user.username}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>

                    {dropdownOpen && (
                      <div className="absolute right-0 mt-2 w-56 rounded-xl bg-popover text-popover-foreground border border-border shadow-xl py-2 z-50">
                        <div className="px-4 py-2 border-b border-border">
                          <p className="text-xs font-semibold text-foreground truncate">
                            {user.name || user.username}
                          </p>
                          <p className="text-[11px] font-mono text-muted-foreground truncate">
                            @{user.username}
                          </p>
                        </div>

                        <div className="py-1">
                          <Link
                            to="/dashboard"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center px-4 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                          >
                            <FolderGit2 className="w-3.5 h-3.5 mr-2.5" />
                            <span>Tracked Repositories</span>
                          </Link>
                          <Link
                            to="/rag"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center px-4 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                          >
                            <BrainCircuit className="w-3.5 h-3.5 mr-2.5" />
                            <span>Knowledge Base (RAG)</span>
                          </Link>
                          <Link
                            to="/mcp"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center px-4 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                          >
                            <Cpu className="w-3.5 h-3.5 mr-2.5" />
                            <span>MCP Hub &amp; Playground</span>
                          </Link>
                        </div>

                        <div className="pt-1 border-t border-border">
                          <button
                            type="button"
                            onClick={() => {
                              setDropdownOpen(false);
                              logout();
                            }}
                            className="flex w-full items-center px-4 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5 mr-2.5" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={loginWithGitHub}
                  className="rounded-full h-8 px-3.5 text-sm hidden sm:inline-flex"
                >
                  Get Started
                </Button>
              )}

              {/* Mobile Menu Trigger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
                className="relative z-20 p-2 rounded-lg text-foreground lg:hidden cursor-pointer hover:bg-muted transition-colors"
              >
                {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden mb-4 rounded-3xl border border-border bg-background p-6 shadow-2xl space-y-6">
              {user ? (
                <div className="space-y-3">
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-1.5 text-base font-medium text-muted-foreground hover:text-foreground"
                  >
                    Repositories
                  </Link>
                  <Link
                    to="/rag"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-1.5 text-base font-medium text-muted-foreground hover:text-foreground"
                  >
                    Knowledge Base (RAG)
                  </Link>
                  <Link
                    to="/mcp"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-1.5 text-base font-medium text-muted-foreground hover:text-foreground"
                  >
                    MCP Hub &amp; Playground
                  </Link>
                  <div className="pt-3 border-t border-border">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setModalOpen(true);
                      }}
                      className="w-full rounded-full h-9"
                      icon={<Plus className="w-3.5 h-3.5" />}
                    >
                      Track Repository
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <ul className="space-y-4 text-base">
                    {landingNavItems.map((item) => (
                      <li key={item.name}>
                        <a
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className="text-muted-foreground hover:text-foreground block duration-150"
                        >
                          {item.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-4 border-t border-border">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        loginWithGitHub();
                      }}
                      className="w-full rounded-full h-9"
                    >
                      Get Started
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>

      <TrackRepoModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={() => {
          window.dispatchEvent(new CustomEvent('reload-repos'));
        }}
      />
    </>
  );
};
