import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  GitPullRequest,
  FolderGit2,
  BrainCircuit,
  Cpu,
  Plus,
  LogOut,
  Github,
  User as UserIcon,
  ChevronDown,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TrackRepoModal } from './TrackRepoModal';
import { Button } from './ui/Button';
import { AnimatedThemeToggler } from './ui/AnimatedThemeToggler';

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
      setIsScrolled(window.scrollY > 40);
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
    { name: 'Review Deck', href: '#deck' },
    { name: 'Features', href: '#features' },
    { name: 'How It Works', href: '#architecture' },
    { name: 'FAQ', href: '#faq' },
  ];

  return (
    <>
      <nav className="fixed z-40 w-full px-4 top-0">
        <div
          className={`mx-auto mt-3 px-4 sm:px-6 transition-all duration-300 rounded-full ${
            isScrolled
              ? 'bg-white/85 dark:bg-neutral-950/85 max-w-4xl border border-neutral-200/80 dark:border-neutral-800 backdrop-blur-xl shadow-lg'
              : 'max-w-6xl bg-white/60 dark:bg-neutral-950/50 border border-neutral-200/60 dark:border-neutral-800/70 backdrop-blur-md'
          }`}
        >
          <div className="relative flex items-center justify-between py-2.5">
            {/* Brand Logo */}
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/20 group-hover:scale-105 transition-transform duration-200">
                <GitPullRequest className="w-5 h-5" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white tracking-tight">
                  CodeRefactor
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-violet-500/10 text-violet-700 dark:text-violet-300 border border-violet-500/20">
                  AI
                </span>
              </div>
            </Link>

            {/* Center Nav Links */}
            {user ? (
              <div className="hidden lg:flex items-center space-x-1">
                <Link
                  to="/dashboard"
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5 ${
                    isDashboardActive
                      ? 'bg-violet-500/10 text-violet-700 dark:text-violet-300 font-semibold'
                      : 'text-neutral-600 dark:text-neutral-300 hover:text-violet-600 dark:hover:text-violet-400'
                  }`}
                >
                  <FolderGit2 className="w-3.5 h-3.5" />
                  <span>Repositories</span>
                </Link>

                <Link
                  to="/rag"
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5 ${
                    isRagActive
                      ? 'bg-violet-500/10 text-violet-700 dark:text-violet-300 font-semibold'
                      : 'text-neutral-600 dark:text-neutral-300 hover:text-violet-600 dark:hover:text-violet-400'
                  }`}
                >
                  <BrainCircuit className="w-3.5 h-3.5" />
                  <span>Knowledge Base</span>
                </Link>

                <Link
                  to="/mcp"
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5 ${
                    isMcpActive
                      ? 'bg-violet-500/10 text-violet-700 dark:text-violet-300 font-semibold'
                      : 'text-neutral-600 dark:text-neutral-300 hover:text-violet-600 dark:hover:text-violet-400'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>MCP Hub</span>
                </Link>
              </div>
            ) : (
              <div className="hidden lg:flex items-center space-x-7">
                <ul className="flex gap-7 text-sm font-medium">
                  {landingNavItems.map((item) => (
                    <li key={item.name}>
                      <a
                        href={item.href}
                        className="text-neutral-600 dark:text-neutral-300 hover:text-violet-600 dark:hover:text-violet-400 duration-150 transition-colors"
                      >
                        {item.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Right Controls */}
            <div className="flex items-center space-x-2.5">
              <AnimatedThemeToggler className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 transition-colors" />

              {user ? (
                <>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setModalOpen(true)}
                    className="rounded-full h-9 px-3.5 text-xs font-semibold hidden sm:inline-flex"
                    icon={<Plus className="w-3.5 h-3.5" />}
                  >
                    Track Repo
                  </Button>

                  {/* User Dropdown */}
                  <div className="relative" ref={dropdownRef}>
                    <button
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                      className="flex items-center space-x-2 p-1 pr-2.5 rounded-full bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 transition-all duration-200"
                    >
                      {user.avatar_url ? (
                        <img
                          src={user.avatar_url}
                          alt={user.username}
                          className="w-6 h-6 rounded-full object-cover border border-neutral-200 dark:border-neutral-700"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-violet-100 dark:bg-violet-900/50 flex items-center justify-center text-violet-600 dark:text-violet-300">
                          <UserIcon className="w-3.5 h-3.5" />
                        </div>
                      )}
                      <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 hidden sm:inline">
                        @{user.username}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" />
                    </button>

                    {dropdownOpen && (
                      <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xl py-2 z-50">
                        <div className="px-4 py-2 border-b border-neutral-200 dark:border-neutral-800">
                          <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                            {user.name || user.username}
                          </p>
                          <p className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 truncate">
                            @{user.username}
                          </p>
                        </div>

                        <div className="py-1">
                          <Link
                            to="/dashboard"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center px-4 py-2 text-xs text-neutral-700 dark:text-neutral-300 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                          >
                            <FolderGit2 className="w-3.5 h-3.5 mr-2.5 text-violet-500" />
                            <span>Tracked Repositories</span>
                          </Link>
                          <Link
                            to="/rag"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center px-4 py-2 text-xs text-neutral-700 dark:text-neutral-300 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                          >
                            <BrainCircuit className="w-3.5 h-3.5 mr-2.5 text-indigo-500" />
                            <span>Knowledge Base (RAG)</span>
                          </Link>
                          <Link
                            to="/mcp"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center px-4 py-2 text-xs text-neutral-700 dark:text-neutral-300 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                          >
                            <Cpu className="w-3.5 h-3.5 mr-2.5 text-emerald-500" />
                            <span>MCP Hub &amp; Playground</span>
                          </Link>
                        </div>

                        <div className="pt-1 border-t border-neutral-200 dark:border-neutral-800">
                          <button
                            onClick={() => {
                              setDropdownOpen(false);
                              logout();
                            }}
                            className="flex w-full items-center px-4 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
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
                  className="rounded-full h-9 px-4 text-xs font-semibold hidden sm:inline-flex"
                  icon={<Github className="w-3.5 h-3.5" />}
                >
                  Sign in with GitHub
                </Button>
              )}

              {/* Mobile Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
                className="relative p-2 rounded-lg text-neutral-700 dark:text-neutral-300 lg:hidden"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Dropdown */}
          {mobileMenuOpen && (
            <div className="lg:hidden py-4 border-t border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-xl rounded-2xl p-4 shadow-xl mb-2">
              {user ? (
                <div className="space-y-2">
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-violet-600"
                  >
                    Repositories
                  </Link>
                  <Link
                    to="/rag"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-violet-600"
                  >
                    Knowledge Base (RAG)
                  </Link>
                  <Link
                    to="/mcp"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-violet-600"
                  >
                    MCP Hub &amp; Playground
                  </Link>
                  <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setModalOpen(true);
                      }}
                      className="w-full rounded-xl"
                      icon={<Plus className="w-3.5 h-3.5" />}
                    >
                      Track Repository
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <ul className="space-y-2.5 text-sm font-medium">
                    {landingNavItems.map((item) => (
                      <li key={item.name}>
                        <a
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className="block py-1 text-neutral-700 dark:text-neutral-300 hover:text-violet-600"
                        >
                          {item.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        loginWithGitHub();
                      }}
                      className="w-full rounded-xl"
                      icon={<Github className="w-3.5 h-3.5" />}
                    >
                      Sign in with GitHub
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* Track Repo Modal */}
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
