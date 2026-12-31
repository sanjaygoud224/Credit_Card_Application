import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  CreditCard,
  FilePlus2,
  FileText,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  ScrollText,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { CurrencyToggle } from '../../app/CurrencyContext';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../app/ToastContext';
import type { Role } from '../../types/api';
import { RoleBadge } from '../common';

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  roles: Role[];
}

const NAV_ITEMS: NavItem[] = [
  // Customer
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, roles: ['CUSTOMER'] },
  { label: 'Apply for Card', to: '/applications/new', icon: FilePlus2, roles: ['CUSTOMER'] },
  { label: 'My Applications', to: '/applications', icon: FileText, roles: ['CUSTOMER'] },
  { label: 'My Cards', to: '/cards', icon: CreditCard, roles: ['CUSTOMER'] },
  { label: 'Change Card PIN', to: '/pin/change', icon: KeyRound, roles: ['CUSTOMER'] },

  // Staff / Admin shared
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard, roles: ['ADMIN'] },
  {
    label: 'Applications',
    to: '/staff/applications',
    icon: FileText,
    roles: ['CREDIT_OFFICER', 'ADMIN'],
  },
  {
    label: 'Unlock Card',
    to: '/staff/cards/unlock',
    icon: ShieldCheck,
    roles: ['CREDIT_OFFICER', 'ADMIN'],
  },

  // Admin only
  { label: 'Staff & Users', to: '/admin/users', icon: Users, roles: ['ADMIN'] },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: ScrollText, roles: ['ADMIN'] },

  // All authenticated roles
  {
    label: 'Account Security',
    to: '/settings/password',
    icon: Lock,
    roles: ['CUSTOMER', 'CREDIT_OFFICER', 'ADMIN'],
  },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleItems = NAV_ITEMS.filter((item) => (user ? item.roles.includes(user.role) : false));

  const handleLogout = async () => {
    await logout();
    toast.info('You have been signed out.');
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-slate-200/70 bg-white/75 backdrop-blur-2xl">
      <div className="flex h-16 items-center justify-between border-b border-slate-200/60 px-5">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#1d1d1f] to-slate-700 shadow-sm">
            <CreditCard className="h-4 w-4 text-white" />
          </div>
          <span className="text-sm font-bold tracking-[0.2em] text-[#1d1d1f] uppercase">HDFC</span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-full p-1 text-slate-500 hover:bg-slate-100 hover:text-[#1d1d1f] lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/applications' || item.to === '/cards' || item.to === '/dashboard'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#1d1d1f] text-white shadow-[0_8px_20px_-8px_rgba(29,29,31,0.55)]'
                    : 'text-slate-600 hover:bg-slate-900/[0.045] hover:text-[#1d1d1f]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-200/60 p-4">
        {user && (
          <div className="mb-3 rounded-2xl border border-slate-200/70 bg-white/70 p-3.5">
            <p className="truncate text-sm font-semibold text-[#1d1d1f]">
              {user.firstName} {user.lastName}
            </p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
            <div className="mt-2">
              <RoleBadge role={user.role} />
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-200/90 bg-white/80 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-900 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="liquid-canvas flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/35 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw]">{sidebarContent}</aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/60 bg-white/65 px-4 backdrop-blur-2xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-full p-1.5 text-slate-600 hover:bg-slate-900/[0.05] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden text-xs font-medium tracking-wider text-slate-500 uppercase sm:inline">
              HDFC Credit Card Portal
            </span>
          </div>

          <div className="flex items-center gap-3">
            <CurrencyToggle tone="light" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
