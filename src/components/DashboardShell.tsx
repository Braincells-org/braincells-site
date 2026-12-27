import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { LayoutDashboard, Palette, User, Shield, Code2, CreditCard, Users, LifeBuoy, Search, LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { BrainCellsLogo } from '@/components/BrandLogo';
import { APPLE_SPRING } from '@/components/SmoothScrollProvider';
import { useApp } from '@/contexts/AppContext';
import { cn } from '@/lib/utils';

const LINKS = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Appearance', to: '/dashboard/preferences', icon: Palette },
  { label: 'Public Profile', to: '/dashboard/profile', icon: User },
  { label: 'Security & MFA', to: '/dashboard/security', icon: Shield },
  { label: 'Developer & API', to: '/dashboard/developer', icon: Code2 },
  { label: 'Billing & Tax', to: '/dashboard/billing', icon: CreditCard },
  { label: 'Team', to: '/dashboard/team', icon: Users },
  { label: 'Support', to: '/dashboard/support', icon: LifeBuoy },
];

export function DashboardShell({ title, children }: { title: string; children: React.ReactNode }) {
  const { profile, activeWorkspace, setActiveWorkspace, setCmdOpen, signOut } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#FAFAFA]">
      {/* macOS System Settings Sidebar */}
      <aside className={cn('sticky top-0 flex h-screen shrink-0 flex-col border-r border-[#E4E4E7] bg-[#FAFAFA] transition-all', collapsed ? 'w-[68px]' : 'w-[240px]')}>
        <div className="border-b border-[#E4E4E7] p-3">
          <button
            type="button"
            onClick={() => setActiveWorkspace(activeWorkspace === 'Personal' ? 'BrainCells Core' : 'Personal')}
            className="flex w-full items-center gap-2.5 rounded-[10px] px-2 py-1.5 text-left transition-colors hover:bg-white"
          >
            <BrainCellsLogo size={24} variant="dark-badge" />
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#09090B]">{activeWorkspace}</p>
                <p className="font-mono text-[9px] uppercase text-[#71717A]">{profile.planTier} · switch</p>
              </div>
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 p-2.5">
          {LINKS.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn('group relative flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-[13px]', active ? 'font-medium text-[#09090B]' : 'text-[#71717A] hover:text-[#09090B]')}
              >
                {active && (
                  <motion.span
                    layoutId="macos-sidebar-pill"
                    transition={APPLE_SPRING}
                    className="absolute inset-0 -z-10 rounded-[10px] bg-white shadow-xs ring-1 ring-[#E4E4E7]"
                  />
                )}
                <motion.span whileHover={{ scale: 1.12, rotate: item.to.includes('preferences') ? -10 : 0 }} transition={APPLE_SPRING} className="inline-flex">
                  <item.icon className="h-4 w-4 shrink-0" />
                </motion.span>
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#E4E4E7] p-3">
          <div className="flex items-center justify-between">
            <Link to={`/u/@${profile.handle}`} className="flex min-w-0 items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#09090B] font-mono text-[10px] font-bold text-white">
                {profile.displayName[0]}
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{profile.displayName}</p>
                  <p className="truncate font-mono text-[10px] text-[#71717A]">@{profile.handle}</p>
                </div>
              )}
            </Link>
            <button type="button" onClick={() => setCollapsed(!collapsed)} className="rounded p-1 text-[#71717A] hover:bg-white">
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          </div>
          {!collapsed && (
            <button
              type="button"
              onClick={() => { signOut(); navigate('/'); }}
              className="mt-2 flex w-full items-center gap-2 rounded-[8px] px-2 py-1.5 text-xs text-[#71717A] hover:text-[#DC2626]"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-12 items-center justify-between border-b border-[#E4E4E7]/80 bg-white/80 px-6 backdrop-blur-xl saturate-150">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#71717A]">{activeWorkspace}</span>
            <span className="text-[#E4E4E7]">/</span>
            <span className="font-semibold text-[#09090B]">{title}</span>
          </div>
          <motion.button
            type="button"
            layoutId="macos-cmdk-pill"
            whileTap={{ scale: 0.97 }}
            transition={APPLE_SPRING}
            onClick={() => setCmdOpen(true)}
            className="flex items-center gap-2 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1 text-xs text-[#71717A] hover:bg-white"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] ring-1 ring-[#E4E4E7]">⌘K</kbd>
          </motion.button>
        </header>
        <main className="mx-auto w-full max-w-4xl flex-1 p-6 md:p-10">{children}</main>
      </div>
    </div>
  );
}
