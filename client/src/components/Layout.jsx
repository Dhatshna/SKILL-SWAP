import React, { useState, useEffect, useCallback } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Sparkles,
  ArrowLeftRight,
  MessageSquare,
  Calendar,
  UserCircle2,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Repeat2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import Avatar from './Avatar';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [requestBadge, setRequestBadge] = useState(0);
  const [messageBadge, setMessageBadge] = useState(0);

  const fetchBadgeCounts = useCallback(async () => {
    try {
      const [requestsRes, messagesRes] = await Promise.all([
        api.get('/exchanges/pending-count'),
        api.get('/chat/unread-count'),
      ]);
      setRequestBadge(requestsRes?.data?.pendingIncoming || 0);
      setMessageBadge(messagesRes?.data?.unreadMessages || 0);
    } catch {
      // Ignore badge fetch errors; badge just won't show.
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchBadgeCounts();
    }
  }, [user, fetchBadgeCounts]);

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/discover', label: 'Discover', icon: Compass },
    { to: '/matches', label: 'Smart Matches', icon: Sparkles },
    { to: '/requests', label: 'Requests', icon: ArrowLeftRight },
    { to: '/chat', label: 'Chat', icon: MessageSquare },
    { to: '/sessions', label: 'Sessions', icon: Calendar },
    { to: '/profile', label: 'My Profile', icon: UserCircle2 },
  ];

  if (user?.role === 'admin') {
    navItems.push({ to: '/admin', label: 'Admin Panel', icon: ShieldCheck });
  }

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
      isActive
        ? 'bg-brand-50 text-brand-800 shadow-[inset_0_0_0_1px_rgba(15,118,110,0.14)]'
        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
    }`;

  const renderBadge = (count) =>
    count > 0 ? (
      <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
        {count > 9 ? '9+' : count}
      </span>
    ) : null;

  return (
    <div className="flex min-h-screen bg-surface-50">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-stone-200/80 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-stone-100 px-5">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
              <Repeat2 className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-stone-900">
                Skill<span className="text-brand-700">Swap</span>
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map(({ to, label, icon: Icon }) => {
            const showRequestBadge = to === '/requests';
            const showMessageBadge = to === '/chat';
            return (
              <NavLink key={to} to={to} className={navLinkClass}>
                <Icon className="h-[18px] w-[18px]" />
                <span>{label}</span>
                {showRequestBadge && renderBadge(requestBadge)}
                {showMessageBadge && renderBadge(messageBadge)}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-stone-100 p-3">
          <div className="mb-2 flex items-center gap-3 rounded-xl bg-stone-50 p-2.5">
            <Avatar src={user?.avatar?.url} name={user?.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-stone-900">{user?.name}</p>
              <p className="truncate text-xs text-stone-500">
                {user?.role === 'admin' ? 'Administrator' : user?.email}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 flex w-72 flex-col bg-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-stone-200/80 px-5">
              <Link
                to="/dashboard"
                className="flex items-center gap-2"
                onClick={() => setMobileOpen(false)}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 text-white">
                  <Repeat2 className="h-4 w-4" />
                </div>
                <span className="text-lg font-extrabold text-stone-900">
                  Skill<span className="text-brand-700">Swap</span>
                </span>
              </Link>
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {navItems.map(({ to, label, icon: Icon }) => {
                const showRequestBadge = to === '/requests';
                const showMessageBadge = to === '/chat';
                return (
                  <NavLink
                    key={to}
                    to={to}
                    className={navLinkClass}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon className="h-[18px] w-[18px] />
                    <span>{label}</span>
                    {showRequestBadge && renderBadge(requestBadge)}
                    {showMessageBadge && renderBadge(messageBadge)}
                  </NavLink>
                );
              })}
            </nav>
            <div className="border-t border-stone-200/80 p-3">
              <button
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-stone-200/80 bg-white/95 px-4 backdrop-blur-sm lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/dashboard" className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-700 text-white">
                <Repeat2 className="h-4 w-4" />
              </div>
              <span className="text-base font-extrabold text-stone-900">
                Skill<span className="text-brand-700">Swap</span>
              </span>
            </Link>
          </div>
          <Link to="/profile">
            <Avatar src={user?.avatar?.url} name={user?.name} size="xs" />
          </Link>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
