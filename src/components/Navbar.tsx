import React, { useState } from 'react';
import {
  Compass,
  LayoutDashboard,
  PlusCircle,
  Search,
  Sparkles,
  User,
  Menu,
  X,
  FileText,
  Shield,
  RotateCcw,
  Bell,
  Mail,
} from 'lucide-react';
import { User as UserType, CampusStats } from '../types/index.ts';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  user: UserType | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  stats: CampusStats | null;
  onResetDemo: () => void;
  unreadNotificationsCount?: number;
  onOpenNotifications?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  user,
  onOpenAuth,
  onLogout,
  stats,
  onResetDemo,
  unreadNotificationsCount = 0,
  onOpenNotifications,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'landing', label: 'Home', icon: Compass },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'report', label: 'Report Item', icon: PlusCircle, highlight: true },
    { id: 'browse', label: 'Browse Items', icon: Search },
    { id: 'matches', label: 'AI Matches', icon: Sparkles, badge: stats?.potentialMatchesCount },
    { id: 'my-reports', label: 'My Reports', icon: FileText },
  ];

  const handleNav = (tabId: string) => {
    setCurrentTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-white shadow-md">
      {/* Top Banner Alert for Campus Community */}
      <div className="bg-gradient-to-r from-blue-900 via-sky-800 to-slate-900 px-4 py-1 text-xs text-sky-200 flex justify-between items-center border-b border-blue-950">
        <div className="flex items-center gap-2 container mx-auto">
          <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>
            CampusFind AI Live Network &bull; <strong className="text-white">{stats?.activeReports ?? 0} active reports</strong> across campus zones
          </span>
          {stats && stats.potentialMatchesCount > 0 && (
            <span className="hidden sm:inline-block bg-sky-500/20 text-sky-300 px-2 py-0.5 rounded text-[11px] border border-sky-400/30">
              ⚡ {stats.potentialMatchesCount} Potential Matches Detected
            </span>
          )}
        </div>
        <button
          onClick={onResetDemo}
          title="Reload fresh campus demo items"
          className="text-[11px] flex items-center gap-1 text-sky-300 hover:text-white hover:underline transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      <div className="container mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <button
          onClick={() => handleNav('landing')}
          className="flex items-center gap-3 text-left focus:outline-none group cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/20 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-lg tracking-tight text-white group-hover:text-sky-300 transition-colors">
                CampusFind <span className="text-sky-400">AI</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-none">Smart Lost & Found Matcher</p>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = currentTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNav(link.id)}
                className={`relative px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 cursor-pointer ${
                  isActive
                    ? 'bg-sky-600/20 text-sky-300 border border-sky-500/30'
                    : link.highlight
                    ? 'bg-sky-500 text-white hover:bg-sky-400 shadow-sm shadow-sky-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className={`w-4 h-4 ${link.highlight && !isActive ? 'text-white' : ''}`} />
                <span>{link.label}</span>
                {typeof link.badge === 'number' && link.badge > 0 && (
                  <span className="bg-amber-500 text-slate-950 font-bold text-[10px] px-1.5 py-0.5 rounded-full">
                    {link.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Account / Auth Section */}
        <div className="hidden lg:flex items-center gap-3">
          {/* Email Notification Bell Button */}
          <button
            onClick={onOpenNotifications}
            title="Campus Email Notifications"
            className="relative p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-sky-500 text-white font-extrabold text-[10px] w-4 h-4 rounded-full flex items-center justify-center animate-pulse shadow-sm">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleNav('profile')}
                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg border text-sm transition-all cursor-pointer ${
                  currentTab === 'profile'
                    ? 'bg-slate-800 border-sky-500 text-sky-300'
                    : 'bg-slate-800/80 border-slate-700 hover:border-slate-600 text-slate-200'
                }`}
              >
                <div className="w-7 h-7 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-300 flex items-center justify-center font-bold text-xs">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="text-left">
                  <div className="text-xs font-semibold leading-tight text-white flex items-center gap-1">
                    {user.name}
                    {user.role === 'staff' && (
                      <span className="bg-blue-900 text-blue-200 text-[9px] px-1 rounded">STAFF</span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 leading-none">{user.studentId || user.email}</div>
                </div>
              </button>
              <button
                onClick={onLogout}
                title="Log out"
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                <span className="sr-only">Log out</span>
                <User className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenAuth}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 rounded-lg text-sm font-medium transition-colors cursor-pointer"
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  onOpenAuth();
                }}
                className="px-4 py-2 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white rounded-lg text-sm font-medium shadow-md shadow-sky-500/20 transition-all cursor-pointer"
              >
                Register
              </button>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="lg:hidden flex items-center gap-2">
          <button
            onClick={onOpenNotifications}
            className="relative p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer"
            title="Email Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute 1 -top-0.5 -right-0.5 bg-sky-500 text-white font-bold text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center">
                {unreadNotificationsCount}
              </span>
            )}
          </button>
          {user && (
            <button
              onClick={() => handleNav('profile')}
              className="w-8 h-8 rounded-full bg-sky-500 text-white font-bold text-xs flex items-center justify-center"
            >
              {user.name.charAt(0).toUpperCase()}
            </button>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-900 border-b border-slate-800 px-4 py-3 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = currentTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNav(link.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                  isActive
                    ? 'bg-sky-600/30 text-sky-300 border border-sky-500/40'
                    : link.highlight
                    ? 'bg-sky-500 text-white font-semibold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </div>
                {typeof link.badge === 'number' && link.badge > 0 && (
                  <span className="bg-amber-500 text-slate-950 font-bold text-xs px-2 py-0.5 rounded-full">
                    {link.badge} matches
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-3 border-t border-slate-800 mt-2 space-y-2">
            {user ? (
              <div className="flex items-center justify-between px-2 py-1">
                <div>
                  <div className="text-sm font-medium text-white">{user.name}</div>
                  <div className="text-xs text-slate-400">{user.email}</div>
                </div>
                <button
                  onClick={onLogout}
                  className="px-3 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded text-xs"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth();
                }}
                className="w-full py-2.5 bg-sky-500 text-white text-center font-medium rounded-lg text-sm"
              >
                Sign In / Student Registration
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
