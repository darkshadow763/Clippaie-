'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Megaphone,
  Clapperboard,
  Wallet,
  Settings,
  Shield,
  Activity,
  Menu,
  X,
  Zap,
  ChevronRight,
} from 'lucide-react';

const mainItems = [
  { href: '/dashboard', label: 'Vue d’ensemble', icon: LayoutDashboard },
  { href: '/dashboard/campaigns', label: 'Campagnes', icon: Megaphone },
  { href: '/dashboard/clips', label: 'Mes clips', icon: Clapperboard },
  { href: '/dashboard/revenue', label: 'Revenus', icon: Wallet },
];

const settingsItems = [
  { href: '/dashboard/general', label: 'Paramètres', icon: Settings },
  { href: '/dashboard/activity', label: 'Activité', icon: Activity },
  { href: '/dashboard/security', label: 'Sécurité', icon: Shield },
];

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  onClick,
}: {
  href: string;
  label: string;
  icon: React.ElementType;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all ${
        active
          ? 'bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/20'
          : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
      }`}
    >
      <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-violet-400' : ''}`} />
      <span className="flex-1">{label}</span>
      {active && <ChevronRight className="h-4 w-4" />}
    </Link>
  );
}

function Sidebar({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <Link href="/" onClick={onNavigate} className="flex items-center gap-3 px-5 py-6">
        <div className="clip-gradient flex h-10 w-10 items-center justify-center rounded-xl shadow-lg shadow-violet-950/40">
          <Zap className="h-5 w-5 fill-white text-white" />
        </div>
        <div>
          <p className="text-xl font-black tracking-tight text-white">
            Clip<span className="text-violet-400">Paie</span>
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Creator workspace
          </p>
        </div>
      </Link>

      <div className="mx-4 h-px bg-white/[0.07]" />

      <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
        <div>
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-600">
            Espace de travail
          </p>
          <div className="space-y-1">
            {mainItems.map((item) => (
              <NavLink
                key={item.href}
                {...item}
                active={pathname === item.href}
                onClick={onNavigate}
              />
            ))}
          </div>
        </div>

        <div>
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-600">
            Préférences
          </p>
          <div className="space-y-1">
            {settingsItems.map((item) => (
              <NavLink
                key={item.href}
                {...item}
                active={pathname === item.href}
                onClick={onNavigate}
              />
            ))}
          </div>
        </div>
      </nav>

      <div className="m-3 rounded-2xl border border-violet-400/15 bg-violet-500/[0.07] p-4">
        <div className="mb-2 flex items-center gap-2 text-violet-300">
          <Zap className="h-4 w-4" />
          <span className="text-xs font-bold">Plan gratuit</span>
        </div>
        <p className="text-xs leading-5 text-slate-400">
          Ton espace ClipPaie est prêt. Commence à suivre tes performances.
        </p>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] border-r border-white/[0.07] bg-[#10101a] lg:block">
        <Sidebar pathname={pathname} />
      </aside>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="Fermer le menu"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsSidebarOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[280px] border-r border-white/10 bg-[#10101a] shadow-2xl">
            <div className="flex justify-end px-3 pt-3">
              <button
                aria-label="Fermer"
                onClick={() => setIsSidebarOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <Sidebar
              pathname={pathname}
              onNavigate={() => setIsSidebarOpen(false)}
            />
          </aside>
        </div>
      )}

      <div className="min-h-screen lg:pl-[260px]">
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-white/[0.07] bg-[#0b0b12]/90 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3">
            <button
              aria-label="Ouvrir le menu"
              onClick={() => setIsSidebarOpen(true)}
              className="rounded-xl border border-white/10 p-2 text-slate-300 hover:bg-white/5 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-sm font-semibold text-white">
                {mainItems.find((item) => item.href === pathname)?.label ||
                  settingsItems.find((item) => item.href === pathname)?.label ||
                  'ClipPaie'}
              </p>
              <p className="hidden text-xs text-slate-500 sm:block">
                Ton espace de gestion des performances
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            <span className="text-xs font-medium text-slate-300">Espace actif</span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1500px] p-4 pb-10 sm:p-7 lg:p-9">
          {children}
        </main>
      </div>
    </div>
  );
}
