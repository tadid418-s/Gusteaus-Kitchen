'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

export type StaffScreen = 'kds' | 'waiter' | 'handoff' | 'manager' | 'catalog';

const NAV: { id: StaffScreen; label: string; sub: string; href: string }[] = [
  { id: 'kds', label: 'Kitchen KDS', sub: 'ወጥ ቤት', href: '/' },
  { id: 'waiter', label: 'Waiter Feed', sub: 'አስተናጋጅ', href: '/waitstaff' },
  { id: 'handoff', label: 'Pickup Handoff', sub: 'መረከቢያ', href: '/?view=handoff' },
  { id: 'catalog', label: 'Menu & Price', sub: 'ምናሌ', href: '/?view=catalog' },
  { id: 'manager', label: 'Manager', sub: 'አስተዳዳሪ', href: '/?view=manager' },
];

/** Live wall clock, rendered only after mount to avoid hydration mismatch. */
export function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, []);
  return now;
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#2B1A17] text-white text-sm font-semibold px-5 py-3 rounded-2xl shadow-xl"
    >
      {message}
    </div>
  );
}

export function useToast(): [string | null, (msg: string) => void] {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2600);
    return () => clearTimeout(t);
  }, [msg]);
  return [msg, setMsg];
}

interface StaffShellProps {
  active: StaffScreen;
  children: React.ReactNode;
  rightSlot?: React.ReactNode;
}

/**
 * Shared chrome for the staff-side operations screens: brand, branch pill,
 * role navigation and status footer. Styled after the Figma staff suite.
 */
export function StaffShell({ active, children, rightSlot }: StaffShellProps) {
  return (
    <div className="min-h-screen bg-[#FDF5EF] text-[#2B1A17] flex flex-col">
      <a
        href="#staff-main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#8C1D18] focus:text-white focus:rounded-xl"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#F1E2D8] px-4 sm:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex items-center gap-4">
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-[#8C1D18] text-white font-black text-lg flex items-center justify-center shadow-sm">
              G
            </div>
            <div className="leading-tight hidden sm:block">
              <p className="text-sm font-extrabold">Gusteau&apos;s Kitchen</p>
              <p className="text-[11px] text-[#8A6F66] font-medium">Staff Suite</p>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2 bg-[#FBEDE6] rounded-full px-3.5 py-1.5 text-xs font-semibold">
            <span aria-hidden="true">🏬</span>
            Flamingo Branch
            <span className="ml-1 inline-flex items-center gap-1 text-[#1F6B3A]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1F6B3A]" />
              Open
            </span>
          </div>

          <nav aria-label="Staff screens" className="flex-1 overflow-x-auto">
            <ul className="flex items-center gap-1.5 bg-[#FBEDE6] rounded-full p-1 w-max mx-auto">
              {NAV.map((n) => {
                const isActive = n.id === active;
                return (
                  <li key={n.id}>
                    <Link
                      href={n.href}
                      aria-current={isActive ? 'page' : undefined}
                      className={`block whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C1D18] ${
                        isActive ? 'bg-[#8C1D18] text-white shadow-sm' : 'text-[#5C4740] hover:bg-white'
                      }`}
                    >
                      {n.label}
                      <span className={`ml-1 font-medium ${isActive ? 'text-white/80' : 'text-[#A08A82]'}`}>({n.sub})</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2 flex-shrink-0">{rightSlot}</div>
        </div>
      </header>

      <main id="staff-main" className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-6">
        {children}
      </main>

      <footer className="border-t border-[#F1E2D8] bg-[#FBEDE6]/60 px-4 sm:px-8 py-3 text-[11px] text-[#8A6F66]">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>Gusteau&apos;s Kitchen Restaurant Management Systems • Addis Ababa, Ethiopia</span>
          <span className="flex items-center gap-3">
            POS &amp; Kitchen Real-Time Engine v2.4
            <span className="inline-flex items-center gap-1 text-[#1F6B3A] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1F6B3A]" /> Cloud Sync Operational
            </span>
          </span>
        </div>
      </footer>
    </div>
  );
}

/** Small white rounded card used across the staff screens. */
export function Card({ className = '', children, ...rest }: React.HTMLAttributes<HTMLElement> & { children: React.ReactNode }) {
  return (
    <section
      {...rest}
      className={`bg-white rounded-3xl border border-[#F3E3DA] shadow-[0_2px_14px_-4px_rgba(140,29,24,0.06)] ${className}`}
    >
      {children}
    </section>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8A6F66]">{children}</p>;
}
