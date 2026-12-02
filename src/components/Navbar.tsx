import { useState, useEffect } from 'react';
import { LayoutDashboard, LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import type { AuthUser } from '../lib/api';

interface NavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  brandName: string;
  logoUrl: string;
  user: AuthUser | null;
  currentView: 'site' | 'admin';
  onNavigateView: (view: 'site' | 'admin') => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onLogout: () => void;
}

const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Library', href: '#library' },
  { label: 'Journal', href: '#journal' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({
  theme,
  onToggleTheme,
  brandName,
  logoUrl,
  user,
  currentView,
  onNavigateView,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavLinkClick = () => {
    if (currentView !== 'site') {
      onNavigateView('site');
    }
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-zinc-800/80 bg-slate-50/90 dark:bg-zinc-950/90 backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Brand logo & wordmark */}
        <a
          href="#top"
          onClick={() => onNavigateView('site')}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-zinc-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 rounded-sm"
        >
          <img
            src={logoUrl}
            alt={`${brandName} logo`}
            className="h-9 w-9 rounded-lg object-cover border border-slate-300/80 dark:border-zinc-700/80 shadow-sm shrink-0"
          />
          <span>{brandName}</span>
        </a>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-zinc-400"
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={handleNavLinkClick}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-slate-950 dark:hover:text-zinc-50 transition-colors duration-150 after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-teal-600 dark:after:bg-teal-400 after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 rounded-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Top Auth Buttons, Admin Page Switcher (Admin only), and Theme Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          {!user ? (
            <div className="hidden sm:flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="neon-rainbow-btn inline-flex h-10 items-center rounded-lg bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-900 dark:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="neon-rainbow-btn inline-flex h-10 items-center rounded-lg bg-slate-950 dark:bg-zinc-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-900 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign Up
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2.5">
              {user.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => onNavigateView(currentView === 'admin' ? 'site' : 'admin')}
                  className="neon-rainbow-btn inline-flex h-10 items-center gap-1.5 rounded-lg bg-slate-950 dark:bg-zinc-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-900 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{currentView === 'admin' ? 'View Website' : 'Dashboard'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onLogout}
                className="neon-rainbow-btn inline-flex h-10 items-center gap-1.5 rounded-lg bg-white dark:bg-zinc-900 px-3.5 text-xs font-semibold text-slate-900 dark:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="neon-rainbow-btn inline-flex h-10 items-center gap-1.5 rounded-lg bg-white dark:bg-zinc-900 px-3 text-xs font-medium text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-teal-400" aria-hidden="true" />
                <span className="hidden md:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <span className="hidden md:inline">Dark</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="neon-rainbow-btn inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-6 py-4 space-y-3"
        >
          <ul className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={handleNavLinkClick}
                  className="flex h-11 items-center text-sm font-medium text-slate-700 dark:text-zinc-300 hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap items-center gap-2.5">
            {!user ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('login');
                  }}
                  className="neon-rainbow-btn inline-flex h-10 items-center rounded-lg bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-900 dark:text-zinc-100 cursor-pointer"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('signup');
                  }}
                  className="neon-rainbow-btn inline-flex h-10 items-center rounded-lg bg-slate-950 dark:bg-zinc-900 px-4 text-xs font-semibold text-white cursor-pointer"
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                {user.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onNavigateView(currentView === 'admin' ? 'site' : 'admin');
                    }}
                    className="neon-rainbow-btn inline-flex h-10 items-center gap-1.5 rounded-lg bg-slate-950 dark:bg-zinc-900 px-4 text-xs font-semibold text-white cursor-pointer"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    <span>{currentView === 'admin' ? 'View Website' : 'Dashboard'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className="neon-rainbow-btn inline-flex h-10 items-center gap-1.5 rounded-lg bg-white dark:bg-zinc-900 px-4 text-xs font-semibold text-slate-900 dark:text-zinc-100 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
