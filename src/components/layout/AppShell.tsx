import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  Bot,
  Building2,
  Coins,
  CreditCard,
  Film,
  LayoutDashboard,
  Link2,
  Megaphone,
  Menu,
  Package,
  ReceiptText,
  Rocket,
  Settings,
  ShieldAlert,
  Sparkles,
  Users,
  Webhook,
  X,
} from 'lucide-react';
import { RatechLogo } from '../ui/RatechLogo';
import { DemoBadge } from '../ui/Primitives';
import { AiAssistantDrawer } from './AiAssistantDrawer';
import { useStore } from '../../context/StoreContext';
import { RoleScope } from '../../types/schema';
import { classNames } from '../../lib/format';

interface NavGroup {
  label: string;
  items: Array<{ to: string; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { to: '/portal', label: 'Dual Portal', icon: Rocket, badge: 'Entry' },
      { to: '/', label: 'Executive Dashboard', icon: LayoutDashboard },
      { to: '/hub', label: 'Affiliate Hub', icon: Sparkles, badge: 'Hot' },
      { to: '/passport', label: 'Affiliate Passport', icon: Award },
    ],
  },
  {
    label: 'Commerce & Brand',
    items: [
      { to: '/brands', label: 'Brands & Promos', icon: Building2 },
      { to: '/products', label: 'Products', icon: Package },
      { to: '/campaigns', label: 'Campaigns', icon: Megaphone },
      { to: '/links', label: 'Affiliate Links', icon: Link2 },
      { to: '/affiliates', label: 'Affiliates', icon: Users },
      { to: '/content', label: 'Content Studio', icon: Film },
    ],
  },
  {
    label: 'Finance & Infra',
    items: [
      { to: '/analytics', label: 'Analytics', icon: BarChart3 },
      { to: '/commissions', label: 'Commissions', icon: Coins },
      { to: '/transactions', label: 'Transactions', icon: ReceiptText },
      { to: '/payouts', label: 'Payout Batches', icon: CreditCard },
      { to: '/webhooks', label: 'Webhook Sandbox', icon: Webhook },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/notifications', label: 'Notifications', icon: Bell },
      { to: '/settings', label: 'Settings & Backup', icon: Settings },
      { to: '/admin', label: 'Admin Console', icon: ShieldAlert },
    ],
  },
];

const ROLES: Array<{ id: RoleScope; label: string }> = [
  { id: 'affiliate', label: 'Affiliate' },
  { id: 'brand', label: 'Brand' },
  { id: 'admin', label: 'Admin' },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { roleScope, setRoleScope, unreadNotifications, setAiOpen, state, activeAffiliate, activeBrand } = useStore();
  const location = useLocation();
  const navigate = useNavigate();

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-950 text-slate-300">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
        <button onClick={() => navigate('/portal')} className="text-left">
          <RatechLogo variant="light" />
        </button>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to);
                const showNotifDot = item.to === '/notifications' && unreadNotifications > 0;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={classNames(
                      'flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium transition-all duration-150',
                      isActive
                        ? 'bg-tech-600 text-white shadow-sm'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    )}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className={classNames('h-4 w-4 shrink-0', isActive ? 'text-white' : 'text-slate-400')} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {showNotifDot ? (
                      <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white tabular-nums">
                        {unreadNotifications}
                      </span>
                    ) : item.badge ? (
                      <span
                        className={classNames(
                          'rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider',
                          isActive ? 'bg-white/20 text-white' : item.badge === 'Hot' ? 'bg-amber-500/20 text-amber-300' : 'bg-tech-600/25 text-tech-200'
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10 p-3">
        <div className="rounded-xl bg-navy-900 border border-white/10 p-3">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-white">
            <Activity className="h-3.5 w-3.5 text-emerald-400" />
            <span>schemaVersion: {state.schemaVersion}</span>
          </div>
          <p className="mt-1 text-[10px] text-slate-400 leading-relaxed">
            PT Rakasa Teknologi Indonesia · Local Demo Engine (IndexedDB + localStorage)
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 z-30 no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden no-print">
          <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full shadow-float">{sidebarContent}</aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 backdrop-blur px-4 sm:px-6 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-xl p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Toggle Menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2">
              {state.settings.demoModeBanner && <DemoBadge label="DEMO DATA · LOCAL" />}
              <span className="hidden xl:inline text-xs text-slate-500">
                {roleScope === 'affiliate'
                  ? `Profil aktif: ${activeAffiliate?.fullName}`
                  : roleScope === 'brand'
                    ? `Brand aktif: ${activeBrand?.name}`
                    : 'Scope: Admin Console (RTI)'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Role Scope Switcher */}
            <div className="flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200/70">
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setRoleScope(r.id)}
                  className={classNames(
                    'rounded-lg px-2.5 py-1 text-xs font-semibold transition-all',
                    roleScope === r.id
                      ? 'bg-navy-950 text-white shadow-sm'
                      : 'text-slate-600 hover:text-navy-950'
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setAiOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-tech-50 border border-tech-200 px-3 py-1.5 text-xs font-semibold text-tech-700 hover:bg-tech-100 transition-colors"
              title="AI Assistant (Demo / Offline Mode)"
            >
              <Bot className="h-4 w-4" />
              <span className="hidden sm:inline">AI Demo</span>
            </button>

            <button
              onClick={() => navigate('/notifications')}
              className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 hover:text-navy-950 transition-colors"
              title="Notifikasi"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white tabular-nums">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto animate-fade-in-up">
          {children}
        </main>

        <footer className="border-t border-slate-200/80 bg-white px-6 py-3.5 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2 no-print">
          <span>
            © 2026 <strong className="text-navy-900">Affiliate OS by RATECH</strong> · PT Rakasa Teknologi Indonesia (RTI)
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            Seluruh angka awal adalah <strong>DEMO DATA</strong> — bukan settlement marketplace riil.
          </span>
        </footer>
      </div>

      <AiAssistantDrawer />
    </div>
  );
};
