import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Store,
  Users,
  KeyRound,
  LogOut,
  Menu,
  X,
  Star,
} from 'lucide-react';
import { RateNestLogo } from '../branding/RateNestLogo.tsx';
import { Badge, formatRoleLabel, roleBadgeTone } from '../common/Badge.tsx';
import { useAuth } from '../../features/authentication/AuthContext.tsx';
import { useToast } from '../common/Toast.tsx';

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

function getNavItems(role: string): NavItem[] {
  if (role === 'SYSTEM_ADMIN') {
    return [
      { label: 'Dashboard', to: '/admin/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
      { label: 'Stores', to: '/admin/stores', icon: <Store className="h-4 w-4" /> },
      { label: 'Users', to: '/admin/users', icon: <Users className="h-4 w-4" /> },
      { label: 'Change Password', to: '/account/password', icon: <KeyRound className="h-4 w-4" /> },
    ];
  }
  if (role === 'STORE_OWNER') {
    return [
      { label: 'Dashboard', to: '/owner/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
      { label: 'Rating Submissions', to: '/owner/ratings', icon: <Star className="h-4 w-4" /> },
      { label: 'Change Password', to: '/account/password', icon: <KeyRound className="h-4 w-4" /> },
    ];
  }
  return [
    { label: 'Store Directory', to: '/stores', icon: <Store className="h-4 w-4" /> },
    { label: 'Change Password', to: '/account/password', icon: <KeyRound className="h-4 w-4" /> },
  ];
}

export const PageHeader: React.FC<{
  title: string;
  description?: string;
  breadcrumb?: string;
  actions?: React.ReactNode;
}> = ({ title, description, breadcrumb, actions }) => {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {breadcrumb && (
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B] mb-1">
            {breadcrumb}
          </p>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-[#17202A]">{title}</h1>
        {description && <p className="mt-1 text-sm text-[#64748B]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const navItems = getNavItems(user.role);

  const handleLogout = async () => {
    try {
      await logout();
      showToast('Signed out successfully');
      navigate('/login', { replace: true });
    } catch {
      showToast('Failed to sign out', 'error');
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-[#E5E7EB]">
      <div>
        <div className="flex h-16 items-center justify-between px-5 border-b border-[#E5E7EB]">
          <Link to="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-lg">
            <RateNestLogo size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="p-3 space-y-1" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#E8F5F2] text-[#0F766E]'
                    : 'text-[#64748B] hover:bg-[#F7F8FA] hover:text-[#17202A]'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-[#E5E7EB] p-3">
        <div className="mb-3 rounded-xl bg-[#F7F8FA] p-3">
          <p className="truncate text-sm font-semibold text-[#17202A]">{user.name}</p>
          <p className="truncate text-xs text-[#64748B]">{user.email}</p>
          <div className="mt-2">
            <Badge tone={roleBadgeTone(user.role)}>{formatRoleLabel(user.role)}</Badge>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E5E7EB] bg-white/95 backdrop-blur-xs px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-[#64748B] hidden sm:inline">
              RateNest Workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Badge tone={roleBadgeTone(user.role)}>{formatRoleLabel(user.role)}</Badge>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto page-transition">
          {children}
        </main>
      </div>
    </div>
  );
};
