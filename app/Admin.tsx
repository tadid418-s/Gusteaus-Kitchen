'use client';

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { MENU_DATABASE } from '../data/mock-data';
import { MenuItem, Modifier } from '../types/pos';

// ─── Extended types ───────────────────────────────────────────────────────────

interface PriceHistoryEntry { price: number; date: string }

type ItemStatus = 'published' | 'draft' | 'archived';
type DietaryTag = 'spicy' | 'vegetarian' | 'vegan' | 'gluten-free' | 'popular' | 'new' | 'contains-nuts';

interface AdminItem extends MenuItem {
  available: boolean;
  status: ItemStatus;
  soldOut: boolean;
  discountedPrice?: number;
  discountPct?: number;
  priceHistory: PriceHistoryEntry[];
  description: string;
  prepTimeMinutes: number;
  availableQty?: number;
  ingredients: string[];
  tags: DietaryTag[];
  sizes: { label: string; price: number }[];
  sortOrder: number;
}

type AdminTab = 'overview' | 'menu';

// ─── Seed factory ─────────────────────────────────────────────────────────────

function seedItem(m: MenuItem, idx: number): AdminItem {
  return {
    ...m,
    available: true,
    status: 'published',
    soldOut: false,
    priceHistory: [],
    description: '',
    prepTimeMinutes: 15,
    ingredients: [],
    tags: m.popular ? ['popular'] : [],
    sizes: [],
    sortOrder: idx,
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function discountPct(base: number, discounted: number) {
  return Math.round(((base - discounted) / base) * 100);
}

// ─── Icons ───────────────────────────────────────────────────────────────────

const Ic = {
  Logo: () => (
    <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3c-2.6 0-4.5 2.5-4.5 5.5 0 2.5 1.5 4.7 3.7 5.3V21h1.6v-7.2c2.2-.6 3.7-2.8 3.7-5.3C16.5 5.5 14.6 3 12 3z" />
    </svg>
  ),
  Overview: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" />
    </svg>
  ),
  Menu: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  ),
  Exit: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  Pencil: () => (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Copy: () => (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  ),
  Flame: () => (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  ),
  Star: () => (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  ),
  Check: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  X: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Plus: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Search: () => (
    <svg className="w-4 h-4 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  History: () => (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="12 8 12 12 14 14" /><path d="M3.05 11a9 9 0 1 0 .5-4.5L1 4v4h4" />
    </svg>
  ),
  Trash: () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" />
    </svg>
  ),
  Tag: () => (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2H2v10l9.29 9.29a1 1 0 0 0 1.41 0l9.29-9.29a1 1 0 0 0 0-1.41L12 2z" />
      <circle cx="7" cy="7" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  ),
};

// ─── Toast ────────────────────────────────────────────────────────────────────

function Toast({ message }: { message: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#2B2623] text-white text-sm font-semibold px-5 py-3 rounded-2xl shadow-lg z-[200] whitespace-nowrap pointer-events-none"
    >
      {message}
    </div>
  );
}

// ─── Toggle ───────────────────────────────────────────────────────────────────

function Toggle({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 cursor-pointer flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4693A] focus-visible:ring-offset-1 ${on ? 'bg-emerald-500' : 'bg-stone-200'}`}
    >
      <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform duration-200 ${on ? 'translate-x-[18px]' : 'translate-x-[2px]'}`} />
    </button>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ label, value, sub, accent }: { label: string; value: string; sub: string; accent: string }) {
  return (
    <div className="bg-white rounded-2xl border border-stone-100 p-5 flex flex-col gap-3 shadow-sm">
      <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider">{label}</p>
      <p className={`text-3xl font-black tracking-tight ${accent}`}>{value}</p>
      <p className="text-xs text-stone-400">{sub}</p>
    </div>
  );
}

// ─── Price History Modal ──────────────────────────────────────────────────────

function PriceHistoryModal({ item, onClose }: { item: AdminItem; onClose: () => void }) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center bg-black/40"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-[#2B2623]">Price History — {item.name}</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-stone-100 cursor-pointer transition-colors"><Ic.X /></button>
        </div>
        {item.priceHistory.length === 0 ? (
          <p className="text-sm text-stone-400 py-4 text-center">No price changes recorded.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-stone-50">
            {item.priceHistory.map((entry, i) => (
              <li key={i} className="py-2.5 flex items-center justify-between text-xs">
                <span className="text-stone-400 font-mono">{entry.date}</span>
                <span className="font-bold text-[#2B2623]">${entry.price.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ─── Overview Tab ─────────────────────────────────────────────────────────────

function OverviewTab({ items }: { items: AdminItem[] }) {
  const total = items.length;
  const published = items.filter((i) => i.status === 'published').length;
  const archived = items.filter((i) => i.status === 'archived').length;
  const avgPrice = total > 0 ? items.reduce((s, i) => s + i.price, 0) / total : 0;
  const popular = items.filter((i) => i.tags.includes('popular'));

  const breakdown = useMemo(() => {
    const map: Record<string, number> = {};
    items.forEach((i) => { map[i.category] = (map[i.category] || 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [items]);

  const STAFF = [
    { name: 'Jean-Luc Moreau', role: 'Head Chef', on: true },
    { name: 'Colette Rousseau', role: 'Sous Chef', on: true },
    { name: 'Linguini Gusteau', role: 'Waiter', on: true },
    { name: 'Sakib Mahamud', role: 'Waiter', on: true },
    { name: 'Remy Dupont', role: 'Runner', on: false },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Items" value={String(total)} sub="In the database" accent="text-[#2B2623]" />
        <StatCard label="Published" value={String(published)} sub="Live on the menu" accent="text-emerald-600" />
        <StatCard label="Archived" value={String(archived)} sub="Hidden from menu" accent="text-stone-500" />
        <StatCard label="Avg. Price" value={`$${avgPrice.toFixed(2)}`} sub="Across all dishes" accent="text-[#B4693A]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-[#2B2623] mb-4">Category Breakdown</h3>
          <div className="flex flex-col gap-3">
            {breakdown.map(([cat, count]) => {
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={cat}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-[#2B2623]">{cat}</span>
                    <span className="text-stone-400 font-mono">{count} · {pct}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#B4693A] rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-[#2B2623] mb-4">Staff on Duty</h3>
          <div className="flex flex-col divide-y divide-stone-50">
            {STAFF.map((s) => (
              <div key={s.name} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                <div className="flex items-center gap-2.5">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${s.on ? 'bg-emerald-400' : 'bg-stone-300'}`} />
                  <div>
                    <p className="text-xs font-semibold text-[#2B2623]">{s.name}</p>
                    <p className="text-[11px] text-stone-400">{s.role}</p>
                  </div>
                </div>
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${s.on ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'}`}>
                  {s.on ? 'On Duty' : 'Off Duty'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {popular.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-[#2B2623] mb-4">Popular Dishes</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {popular.map((item) => (
              <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl bg-[#FAF6EE] border border-stone-100">
                <div className="relative w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-stone-100">
                  {item.imageUrl && (
                    <Image src={item.imageUrl} alt={item.name} fill sizes="48px" className="object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#2B2623] line-clamp-1">{item.name}</p>
                  <p className="text-xs text-[#B4693A] font-mono font-semibold">${item.price.toFixed(2)}</p>
                </div>
                <span className="text-[#B4693A] flex-shrink-0"><Ic.Star /></span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Tag display helpers ──────────────────────────────────────────────────────

const TAG_META: Record<DietaryTag, { label: string; emoji: string; color: string }> = {
  spicy:         { label: 'Spicy',       emoji: '🌶',  color: 'bg-red-50 text-red-600' },
  vegetarian:    { label: 'Vegetarian',  emoji: '🌿',  color: 'bg-green-50 text-green-700' },
  vegan:         { label: 'Vegan',       emoji: '🌱',  color: 'bg-emerald-50 text-emerald-700' },
  'gluten-free': { label: 'Gluten-Free', emoji: '🌾',  color: 'bg-yellow-50 text-yellow-700' },
  popular:       { label: 'Popular',     emoji: '⭐',  color: 'bg-amber-50 text-amber-700' },
  new:           { label: 'New',         emoji: '🆕',  color: 'bg-blue-50 text-blue-700' },
  'contains-nuts': { label: 'Nuts',      emoji: '🥜',  color: 'bg-orange-50 text-orange-700' },
};

const ALL_TAGS: DietaryTag[] = ['spicy', 'vegetarian', 'vegan', 'gluten-free', 'popular', 'new', 'contains-nuts'];

function TagPill({ tag }: { tag: DietaryTag }) {
  const meta = TAG_META[tag];
  return (
    <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${meta.color}`}>
      {meta.emoji} {meta.label}
    </span>
  );
}

// ─── Menu Item Card ───────────────────────────────────────────────────────────

interface CardProps {
  item: AdminItem;
  selected: boolean;
  anySelected: boolean;
  onSelect: (id: string, checked: boolean) => void;
  onEdit: (item: AdminItem) => void;
  onDuplicate: (id: string) => void;
  onToggle86: (id: string) => void;
  onToggleAvailable: (id: string) => void;
}

function MenuItemCard({ item, selected, anySelected, onSelect, onEdit, onDuplicate, onToggle86, onToggleAvailable }: CardProps) {
  const [imgErr, setImgErr] = useState(false);
  const visibleTags = item.tags.slice(0, 3);
  const extraTags = item.tags.length - 3;

  const statusDot =
    item.status === 'published' ? 'bg-emerald-400' :
    item.status === 'draft'     ? 'bg-stone-300' :
                                  'bg-amber-400';

  return (
    <div className={`group relative bg-white rounded-2xl border overflow-hidden shadow-sm transition-all duration-200 ${item.soldOut ? 'opacity-60 grayscale border-stone-200' : 'border-stone-100 hover:shadow-md hover:-translate-y-0.5'}`}>
      {/* Checkbox */}
      <div className={`absolute top-2.5 left-2.5 z-10 transition-opacity duration-150 ${anySelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
        <input
          type="checkbox"
          checked={selected}
          onChange={(e) => onSelect(item.id, e.target.checked)}
          onClick={(e) => e.stopPropagation()}
          className="w-4 h-4 rounded accent-[#B4693A] cursor-pointer"
          aria-label={`Select ${item.name}`}
        />
      </div>

      {/* Status dot */}
      <div className={`absolute top-2.5 right-2.5 z-10 w-2.5 h-2.5 rounded-full border-2 border-white shadow ${statusDot}`} title={item.status} />

      {/* Image */}
      <div className="relative w-full h-40 bg-stone-100 cursor-pointer" onClick={() => onEdit(item)}>
        {!imgErr && item.imageUrl ? (
          <Image src={item.imageUrl} alt={item.name} fill sizes="(max-width:640px) 50vw,(max-width:1024px) 33vw,20vw" className="object-cover" onError={() => setImgErr(true)} />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-stone-300 text-4xl">🍽</div>
        )}
        {item.soldOut && (
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold tracking-wider shadow">86&apos;d</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-3.5 flex flex-col gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#2B2623] leading-snug line-clamp-1" title={item.name}>{item.name}</h3>
          <p className="text-[11px] text-stone-400 mt-0.5">{item.subcategory}</p>
        </div>

        {/* Tags */}
        {item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {visibleTags.map((t) => <TagPill key={t} tag={t} />)}
            {extraTags > 0 && <span className="text-[10px] text-stone-400 font-semibold">+{extraTags}</span>}
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2">
          {item.discountedPrice != null ? (
            <>
              <span className="text-base font-black text-[#B4693A] tabular-nums">${item.discountedPrice.toFixed(2)}</span>
              <span className="text-xs text-stone-400 line-through tabular-nums">${item.price.toFixed(2)}</span>
            </>
          ) : (
            <span className="text-base font-black text-[#2B2623] tabular-nums">${item.price.toFixed(2)}</span>
          )}
        </div>

        {/* Prep time */}
        <p className="text-[11px] text-stone-400">⏱ {item.prepTimeMinutes} min</p>

        {/* Action bar */}
        <div className="flex items-center justify-between pt-1 border-t border-stone-50">
          <div className="flex items-center gap-1">
            <button onClick={() => onEdit(item)} className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 hover:text-[#2B2623] cursor-pointer transition-colors" aria-label="Edit"><Ic.Pencil /></button>
            <button onClick={() => onDuplicate(item.id)} className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 hover:text-[#2B2623] cursor-pointer transition-colors" aria-label="Duplicate"><Ic.Copy /></button>
            <button
              onClick={() => onToggle86(item.id)}
              className={`p-1.5 rounded-lg cursor-pointer transition-colors ${item.soldOut ? 'text-rose-500 bg-rose-50 hover:bg-rose-100' : 'text-stone-400 hover:bg-stone-100 hover:text-rose-500'}`}
              aria-label={item.soldOut ? 'Un-86 dish' : '86 dish'}
            ><Ic.Flame /></button>
          </div>
          <Toggle on={item.available} onToggle={() => onToggleAvailable(item.id)} label={`Toggle availability for ${item.name}`} />
        </div>
      </div>
    </div>
  );
}

// ─── Drawer form state ────────────────────────────────────────────────────────

interface DrawerState {
  name: string;
  description: string;
  category: string;
  subcategory: string;
  prepTimeMinutes: string;
  price: string;
  discountedPrice: string;
  sizes: { label: string; price: string }[];
  available: boolean;
  status: ItemStatus;
  availableQty: string;
  soldOut: boolean;
  tags: DietaryTag[];
  ingredients: string[];
  ingredientInput: string;
  imageUrl: string;
}

function blankDrawer(): DrawerState {
  return {
    name: '', description: '', category: 'Pizza', subcategory: '', prepTimeMinutes: '15',
    price: '', discountedPrice: '', sizes: [], available: true, status: 'published',
    availableQty: '', soldOut: false, tags: [], ingredients: [], ingredientInput: '', imageUrl: '',
  };
}

function itemToDrawer(item: AdminItem): DrawerState {
  return {
    name: item.name, description: item.description, category: item.category,
    subcategory: item.subcategory, prepTimeMinutes: String(item.prepTimeMinutes),
    price: item.price.toFixed(2), discountedPrice: item.discountedPrice != null ? item.discountedPrice.toFixed(2) : '',
    sizes: item.sizes.map((s) => ({ label: s.label, price: String(s.price) })),
    available: item.available, status: item.status,
    availableQty: item.availableQty != null ? String(item.availableQty) : '',
    soldOut: item.soldOut, tags: [...item.tags], ingredients: [...item.ingredients],
    ingredientInput: '', imageUrl: item.imageUrl,
  };
}

// ─── Add/Edit Drawer ──────────────────────────────────────────────────────────

interface DrawerProps {
  editItem: AdminItem | null;
  onSave: (draft: DrawerState, asDraft: boolean, editItem: AdminItem | null) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
  onViewHistory: (item: AdminItem) => void;
}

function ItemDrawer({ editItem, onSave, onDelete, onClose, onViewHistory }: DrawerProps) {
  const [form, setForm] = useState<DrawerState>(() => editItem ? itemToDrawer(editItem) : blankDrawer());
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const set = useCallback(<K extends keyof DrawerState>(key: K, val: DrawerState[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  }, []);

  const baseNum = parseFloat(form.price);
  const discNum = parseFloat(form.discountedPrice);
  const liveDiscount = !isNaN(baseNum) && !isNaN(discNum) && baseNum > discNum
    ? discountPct(baseNum, discNum) : null;

  const toggleTag = (tag: DietaryTag) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
    }));
  };

  const addIngredient = () => {
    const val = form.ingredientInput.trim();
    if (!val) return;
    const newIngredients = val.split(',').map((s) => s.trim()).filter(Boolean);
    setForm((prev) => ({ ...prev, ingredients: [...prev.ingredients, ...newIngredients], ingredientInput: '' }));
  };

  const removeIngredient = (idx: number) => {
    setForm((prev) => ({ ...prev, ingredients: prev.ingredients.filter((_, i) => i !== idx) }));
  };

  const addSize = () => setForm((prev) => ({ ...prev, sizes: [...prev.sizes, { label: '', price: '' }] }));
  const removeSize = (idx: number) => setForm((prev) => ({ ...prev, sizes: prev.sizes.filter((_, i) => i !== idx) }));
  const updateSize = (idx: number, field: 'label' | 'price', val: string) => {
    setForm((prev) => {
      const sizes = [...prev.sizes];
      sizes[idx] = { ...sizes[idx], [field]: val };
      return { ...prev, sizes };
    });
  };

  const CATEGORIES = ['Pizza', 'Steak', 'Pasta', 'Salad', 'Rice', 'Noodle'];

  const inputCls = 'w-full text-sm text-[#2B2623] border border-stone-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-[#B4693A] focus:border-transparent transition-all placeholder:text-stone-300';
  const labelCls = 'text-xs font-semibold text-[#2B2623] mb-1 block';
  const sectionCls = 'flex flex-col gap-3 pb-5 border-b border-stone-100';
  const sectionTitleCls = 'text-xs font-black text-stone-400 uppercase tracking-wider';

  return (
    <>
      {/* Overlay */}
      <div
        ref={overlayRef}
        className="fixed inset-0 z-40 bg-black/30"
        onMouseDown={(e) => { if (e.target === overlayRef.current) onClose(); }}
      />
      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-[480px] z-50 bg-white shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 flex-shrink-0">
          <h2 className="text-base font-black text-[#2B2623]">{editItem ? 'Edit Dish' : 'Add Dish'}</h2>
          <div className="flex items-center gap-2">
            {editItem && (
              <button onClick={() => onViewHistory(editItem)} className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 cursor-pointer transition-colors" title="Price history"><Ic.History /></button>
            )}
            <button onClick={onClose} className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 cursor-pointer transition-colors"><Ic.X /></button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">

          {/* A. Basic Info */}
          <div className={sectionCls}>
            <p className={sectionTitleCls}>A. Basic Info</p>
            <div>
              <label className={labelCls}>Dish Name</label>
              <input className={inputCls} value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Margherita (16 Inch)" />
            </div>
            <div>
              <label className={labelCls}>Description</label>
              <textarea className={`${inputCls} resize-none`} rows={3} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Short description…" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Category</label>
                <select className={inputCls} value={CATEGORIES.includes(form.category) ? form.category : '__custom__'} onChange={(e) => { if (e.target.value !== '__custom__') set('category', e.target.value); }}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  {!CATEGORIES.includes(form.category) && <option value="__custom__">{form.category}</option>}
                  <option value="__custom__">Other…</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Subcategory</label>
                <input className={inputCls} value={form.subcategory} onChange={(e) => set('subcategory', e.target.value)} placeholder="e.g. Classic Pizzas" />
              </div>
            </div>
            <div>
              <label className={labelCls}>Prep Time (minutes)</label>
              <input type="number" min="1" className={inputCls} value={form.prepTimeMinutes} onChange={(e) => set('prepTimeMinutes', e.target.value)} />
            </div>
          </div>

          {/* B. Pricing */}
          <div className={sectionCls}>
            <p className={sectionTitleCls}>B. Pricing</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Base Price ($)</label>
                <input type="number" min="0" step="0.5" className={inputCls} value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="0.00" />
              </div>
              <div>
                <label className={labelCls}>
                  Promotional Price ($)
                  {liveDiscount !== null && (
                    <span className="ml-2 text-[10px] font-bold bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded-full">{liveDiscount}% off</span>
                  )}
                </label>
                <input type="number" min="0" step="0.5" className={inputCls} value={form.discountedPrice} onChange={(e) => set('discountedPrice', e.target.value)} placeholder="Optional" />
              </div>
            </div>
            {/* Sizes */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className={labelCls + ' mb-0'}>Sizes (optional)</label>
                <button type="button" onClick={addSize} className="text-xs font-semibold text-[#B4693A] hover:underline cursor-pointer">+ Add size</button>
              </div>
              {form.sizes.length > 0 && (
                <div className="flex flex-col gap-2">
                  {form.sizes.map((sz, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input className={`${inputCls} flex-1`} placeholder="Label (e.g. Small)" value={sz.label} onChange={(e) => updateSize(i, 'label', e.target.value)} />
                      <input type="number" min="0" step="0.5" className={`${inputCls} w-24`} placeholder="$" value={sz.price} onChange={(e) => updateSize(i, 'price', e.target.value)} />
                      <button type="button" onClick={() => removeSize(i)} className="p-1.5 rounded-lg text-stone-400 hover:bg-rose-50 hover:text-rose-500 cursor-pointer transition-colors"><Ic.X /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* C. Availability */}
          <div className={sectionCls}>
            <p className={sectionTitleCls}>C. Availability</p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#2B2623] font-semibold">Available on menu</span>
              <Toggle on={form.available} onToggle={() => set('available', !form.available)} label="Toggle available" />
            </div>
            <div>
              <label className={labelCls}>Status</label>
              <select className={inputCls} value={form.status} onChange={(e) => set('status', e.target.value as ItemStatus)}>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Available Quantity (blank = unlimited)</label>
              <input type="number" min="0" className={inputCls} value={form.availableQty} onChange={(e) => set('availableQty', e.target.value)} placeholder="Unlimited" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#2B2623] font-semibold">Sold Out (86&apos;d)</span>
              <Toggle on={form.soldOut} onToggle={() => set('soldOut', !form.soldOut)} label="Toggle sold out" />
            </div>
          </div>

          {/* D. Tags */}
          <div className={sectionCls}>
            <p className={sectionTitleCls}>D. Tags &amp; Dietary</p>
            <div className="grid grid-cols-2 gap-2">
              {ALL_TAGS.map((tag) => {
                const meta = TAG_META[tag];
                const checked = form.tags.includes(tag);
                return (
                  <label key={tag} className="flex items-center gap-2 cursor-pointer select-none">
                    <input type="checkbox" checked={checked} onChange={() => toggleTag(tag)} className="w-4 h-4 rounded accent-[#B4693A]" />
                    <span className="text-xs font-semibold text-[#2B2623]">{meta.emoji} {meta.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* E. Ingredients */}
          <div className={sectionCls}>
            <p className={sectionTitleCls}>E. Ingredients</p>
            <div className="flex gap-2">
              <input
                className={`${inputCls} flex-1`}
                value={form.ingredientInput}
                onChange={(e) => set('ingredientInput', e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addIngredient(); } }}
                placeholder="Tomato, Mozzarella, … (comma-separated)"
              />
              <button type="button" onClick={addIngredient} className="px-3 py-2 rounded-xl bg-stone-100 text-stone-600 text-sm font-semibold hover:bg-stone-200 cursor-pointer transition-colors flex-shrink-0">Add</button>
            </div>
            {form.ingredients.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {form.ingredients.map((ing, i) => (
                  <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FAF6EE] text-[#2B2623] border border-stone-200">
                    {ing}
                    <button onClick={() => removeIngredient(i)} className="text-stone-400 hover:text-rose-500 cursor-pointer transition-colors"><Ic.X /></button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* F. Image */}
          <div className="flex flex-col gap-3">
            <p className={sectionTitleCls}>F. Image URL</p>
            <div className="flex gap-3 items-start">
              {form.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.imageUrl} alt="preview" className="w-16 h-16 rounded-xl object-cover flex-shrink-0 border border-stone-200" />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-stone-100 flex items-center justify-center text-stone-300 text-2xl flex-shrink-0">🍽</div>
              )}
              <input className={`${inputCls} flex-1`} value={form.imageUrl} onChange={(e) => set('imageUrl', e.target.value)} placeholder="https://..." />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 px-6 py-4 border-t border-stone-100 flex items-center gap-3">
          {editItem && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Delete "${editItem.name}"? This cannot be undone.`)) onDelete(editItem.id);
              }}
              className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 cursor-pointer transition-colors"
              aria-label="Delete dish"
            ><Ic.Trash /></button>
          )}
          <div className="flex items-center gap-2 ml-auto">
            <button onClick={onClose} className="text-sm font-semibold text-stone-400 hover:text-[#2B2623] cursor-pointer transition-colors px-2">Cancel</button>
            <button onClick={() => onSave(form, true, editItem)} className="px-4 py-2 rounded-xl bg-stone-100 text-stone-700 text-sm font-bold hover:bg-stone-200 cursor-pointer transition-all">Save Draft</button>
            <button onClick={() => onSave(form, false, editItem)} className="px-4 py-2 rounded-xl bg-[#B4693A] text-white text-sm font-bold hover:bg-[#9e5830] cursor-pointer transition-all shadow-sm">Publish</button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Bulk Actions Bar ─────────────────────────────────────────────────────────

function BulkBar({
  count, onPublish, onArchive, onDelete, onClear,
}: {
  count: number; onPublish: () => void; onArchive: () => void; onDelete: () => void; onClear: () => void;
}) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] bg-[#2B2623] text-white rounded-2xl shadow-xl px-5 py-3 flex items-center gap-4">
      <span className="text-sm font-bold">{count} selected</span>
      <div className="w-px h-5 bg-white/20" />
      <button onClick={onPublish} className="text-xs font-bold text-emerald-300 hover:text-emerald-100 cursor-pointer transition-colors">Publish</button>
      <button onClick={onArchive} className="text-xs font-bold text-amber-300 hover:text-amber-100 cursor-pointer transition-colors">Archive</button>
      <button onClick={onDelete} className="text-xs font-bold text-rose-300 hover:text-rose-100 cursor-pointer transition-colors">Delete</button>
      <button onClick={onClear} className="p-1 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"><Ic.X /></button>
    </div>
  );
}

// ─── Menu Tab ─────────────────────────────────────────────────────────────────

interface MenuTabProps {
  items: AdminItem[];
  setItems: React.Dispatch<React.SetStateAction<AdminItem[]>>;
  showToast: (msg: string) => void;
}

function MenuTab({ items, setItems, showToast }: MenuTabProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'all' | ItemStatus>('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editItem, setEditItem] = useState<AdminItem | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [historyItem, setHistoryItem] = useState<AdminItem | null>(null);

  const categories = useMemo(() => ['All', ...Array.from(new Set(items.map((i) => i.category)))], [items]);

  const catCounts = useMemo(() => {
    const map: Record<string, number> = { All: items.length };
    items.forEach((i) => { map[i.category] = (map[i.category] || 0) + 1; });
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchCat = catFilter === 'All' || item.category === catFilter;
      const matchStatus = statusFilter === 'all' || item.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchSearch = !q || item.name.toLowerCase().includes(q) || item.subcategory.toLowerCase().includes(q);
      return matchCat && matchStatus && matchSearch;
    });
  }, [items, catFilter, statusFilter, search]);

  const openAdd = () => { setEditItem(null); setDrawerOpen(true); };
  const openEdit = (item: AdminItem) => { setEditItem(item); setDrawerOpen(true); };
  const closeDrawer = () => setDrawerOpen(false);

  const handleSave = (form: DrawerState, asDraft: boolean, existing: AdminItem | null) => {
    const basePrice = parseFloat(form.price) || 0;
    const discPrice = form.discountedPrice !== '' ? parseFloat(form.discountedPrice) : undefined;

    const newPriceHistory: PriceHistoryEntry[] = existing
      ? (existing.price !== basePrice ? [...existing.priceHistory, { price: existing.price, date: todayStr() }] : existing.priceHistory)
      : [];

    const patch: Omit<AdminItem, 'id' | 'availableModifiers' | 'sortOrder'> = {
      name: form.name || 'Untitled',
      description: form.description,
      category: form.category,
      subcategory: form.subcategory,
      price: basePrice,
      discountedPrice: discPrice,
      discountPct: discPrice != null ? discountPct(basePrice, discPrice) : undefined,
      imageUrl: form.imageUrl,
      popular: form.tags.includes('popular'),
      prepTimeMinutes: parseInt(form.prepTimeMinutes) || 15,
      availableQty: form.availableQty !== '' ? parseInt(form.availableQty) : undefined,
      ingredients: form.ingredients,
      tags: form.tags,
      sizes: form.sizes.map((s) => ({ label: s.label, price: parseFloat(s.price) || 0 })),
      available: form.available,
      status: asDraft ? 'draft' : form.status === 'archived' ? 'archived' : 'published',
      soldOut: form.soldOut,
      priceHistory: newPriceHistory,
    };

    if (existing) {
      setItems((prev) => prev.map((i) => i.id === existing.id ? { ...i, ...patch } : i));
      showToast(`${patch.name} updated.`);
    } else {
      const newItem: AdminItem = {
        ...patch,
        id: `custom-${Date.now()}`,
        availableModifiers: [] as Modifier[],
        sortOrder: items.length,
      };
      setItems((prev) => [...prev, newItem]);
      showToast(`${patch.name} added.`);
    }
    setDrawerOpen(false);
  };

  const handleDelete = (id: string) => {
    const name = items.find((i) => i.id === id)?.name ?? 'Item';
    setItems((prev) => prev.filter((i) => i.id !== id));
    showToast(`${name} deleted.`);
    setDrawerOpen(false);
  };

  const handleDuplicate = (id: string) => {
    const src = items.find((i) => i.id === id);
    if (!src) return;
    const clone: AdminItem = { ...src, id: `copy-${Date.now()}`, name: `${src.name} (Copy)`, status: 'draft', sortOrder: items.length };
    setItems((prev) => [...prev, clone]);
    showToast(`"${src.name}" duplicated as draft.`);
  };

  const handleToggle86 = (id: string) => {
    setItems((prev) => prev.map((i) => {
      if (i.id !== id) return i;
      showToast(i.soldOut ? `${i.name} is back.` : `${i.name} marked 86'd.`);
      return { ...i, soldOut: !i.soldOut };
    }));
  };

  const handleToggleAvailable = (id: string) => {
    setItems((prev) => prev.map((i) => {
      if (i.id !== id) return i;
      showToast(i.available ? `${i.name} hidden from menu.` : `${i.name} available on menu.`);
      return { ...i, available: !i.available };
    }));
  };

  const handleSelect = (id: string, checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      checked ? next.add(id) : next.delete(id);
      return next;
    });
  };

  const bulkPublish = () => {
    setItems((prev) => prev.map((i) => selected.has(i.id) ? { ...i, status: 'published' } : i));
    showToast(`${selected.size} items published.`);
    setSelected(new Set());
  };

  const bulkArchive = () => {
    setItems((prev) => prev.map((i) => selected.has(i.id) ? { ...i, status: 'archived' } : i));
    showToast(`${selected.size} items archived.`);
    setSelected(new Set());
  };

  const bulkDelete = () => {
    if (!window.confirm(`Delete ${selected.size} items? This cannot be undone.`)) return;
    setItems((prev) => prev.filter((i) => !selected.has(i.id)));
    showToast(`${selected.size} items deleted.`);
    setSelected(new Set());
  };

  const STATUS_OPTIONS: { value: 'all' | ItemStatus; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'published', label: 'Published' },
    { value: 'draft', label: 'Draft' },
    { value: 'archived', label: 'Archived' },
  ];

  return (
    <>
      <div className="flex flex-col gap-5">
        {/* Toolbar */}
        <div className="flex flex-col gap-3">
          {/* Category tabs + Add button */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none flex-1 pb-1" role="group" aria-label="Category filter">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCatFilter(cat)}
                  aria-pressed={catFilter === cat}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4693A] ${catFilter === cat ? 'bg-[#2B2623] text-white shadow-sm' : 'bg-white text-stone-500 border border-stone-200 hover:border-stone-300 hover:text-[#2B2623]'}`}
                >
                  {cat}
                  <span className={`text-[11px] font-mono px-1.5 py-0.5 rounded-full ${catFilter === cat ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-500'}`}>
                    {catCounts[cat] ?? 0}
                  </span>
                </button>
              ))}
            </div>
            <button
              onClick={openAdd}
              className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B4693A] text-white text-xs font-bold hover:bg-[#9e5830] cursor-pointer transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4693A]"
            >
              <Ic.Plus /> Add Dish
            </button>
          </div>

          {/* Search + status filter */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"><Ic.Search /></span>
              <input
                type="text"
                placeholder="Search dishes…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-xl border border-stone-200 text-sm bg-white text-[#2B2623] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#B4693A] focus:border-transparent w-52 transition-all"
              />
            </div>
            <div className="flex items-center gap-1.5">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setStatusFilter(opt.value)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4693A] ${statusFilter === opt.value ? 'bg-[#2B2623] text-white' : 'bg-white text-stone-500 border border-stone-200 hover:text-[#2B2623]'}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-stone-400 ml-auto">
              {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
            </p>
          </div>
        </div>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filtered.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                selected={selected.has(item.id)}
                anySelected={selected.size > 0}
                onSelect={handleSelect}
                onEdit={openEdit}
                onDuplicate={handleDuplicate}
                onToggle86={handleToggle86}
                onToggleAvailable={handleToggleAvailable}
              />
            ))}
          </div>
        ) : (
          <div className="py-24 text-center text-sm text-stone-400">No dishes match your filters.</div>
        )}
      </div>

      {/* Drawer */}
      {drawerOpen && (
        <ItemDrawer
          editItem={editItem}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={closeDrawer}
          onViewHistory={(item) => setHistoryItem(item)}
        />
      )}

      {/* Price history modal */}
      {historyItem && <PriceHistoryModal item={historyItem} onClose={() => setHistoryItem(null)} />}

      {/* Bulk bar */}
      {selected.size > 0 && (
        <BulkBar
          count={selected.size}
          onPublish={bulkPublish}
          onArchive={bulkArchive}
          onDelete={bulkDelete}
          onClear={() => setSelected(new Set())}
        />
      )}
    </>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [items, setItems] = useState<AdminItem[]>(() => MENU_DATABASE.map(seedItem));
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3000);
  }, []);

  const NAV: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <Ic.Overview /> },
    { id: 'menu', label: 'Menu', icon: <Ic.Menu /> },
  ];

  const headerTitle = activeTab === 'menu' ? 'Menu Management' : 'Overview';

  return (
    <div className="min-h-screen bg-[#FAF6EE] flex antialiased">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 bg-white border-r border-stone-100 flex flex-col py-6 px-4 gap-1 shadow-sm">
        <div className="flex items-center gap-2.5 px-2 mb-6">
          <div className="w-9 h-9 rounded-xl bg-[#2B2623] flex items-center justify-center flex-shrink-0 shadow-sm">
            <Ic.Logo />
          </div>
          <div>
            <p className="text-sm font-black text-[#2B2623] leading-tight">Gusteau&apos;s</p>
            <p className="text-[11px] text-stone-400 font-medium">Admin Panel</p>
          </div>
        </div>
        <nav className="flex flex-col gap-1 flex-1" aria-label="Admin navigation">
          {NAV.map(({ id, label, icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              aria-current={activeTab === id ? 'page' : undefined}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4693A] ${activeTab === id ? 'bg-[#2B2623] text-white shadow-sm' : 'text-stone-500 hover:bg-stone-50 hover:text-[#2B2623]'}`}
            >
              {icon}{label}
            </button>
          ))}
        </nav>
        <a href="/" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-stone-400 hover:text-[#2B2623] hover:bg-stone-50 transition-colors duration-150">
          <Ic.Exit /> Back to POS
        </a>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-stone-100 px-7 py-4 flex items-center justify-between gap-4 flex-shrink-0 sticky top-0 z-30">
          <h1 className="text-xl font-black text-[#2B2623] tracking-tight">{headerTitle}</h1>
        </header>
        <main className="flex-1 overflow-y-auto px-7 py-6">
          {activeTab === 'overview' && <OverviewTab items={items} />}
          {activeTab === 'menu' && <MenuTab items={items} setItems={setItems} showToast={showToast} />}
        </main>
      </div>

      {toast && <Toast message={toast} />}
    </div>
  );
}
