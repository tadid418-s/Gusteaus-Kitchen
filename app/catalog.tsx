'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { StaffShell, Card, Eyebrow, Toast, useToast } from '../components/staff/StaffShell';
import {
  CATALOG_CATEGORIES,
  CATALOG_ITEMS,
  CatalogCategory,
  CatalogItem,
  PRICE_AUDIT_LOG,
} from '../data/staff-ops-data';

const STATIONS = ['Spit / Flame Grill #1', 'Fryer #02', 'Clay Pot #01', 'Beverage Bar', 'Cold Line'];
const VAT_RATE = 0.15;

const marginOf = (price: number, cogs: number) => (price > 0 ? ((price - cogs) / price) * 100 : 0);

interface Addon {
  id: string;
  name: string;
  priceETB: number;
}

type SortKey = 'revenue' | 'price' | 'margin' | 'name';

export function MenuCatalogView() {
  const [toast, showToast] = useToast();
  const [items, setItems] = useState<CatalogItem[]>(CATALOG_ITEMS);
  const [published, setPublished] = useState<CatalogItem[]>(CATALOG_ITEMS);
  const [category, setCategory] = useState<CatalogCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'flamingo' | 'all'>('flamingo');
  const [sortKey, setSortKey] = useState<SortKey>('revenue');
  const [editingId, setEditingId] = useState<string | null>('c1');
  const [audit, setAudit] = useState(PRICE_AUDIT_LOG);

  const pendingIds = items.filter((i) => {
    const p = published.find((x) => x.id === i.id);
    return !p || p.priceETB !== i.priceETB || p.live !== i.live;
  }).map((i) => i.id);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter(
      (i) =>
        (category === 'all' || i.category === category) &&
        (!q || i.name.toLowerCase().includes(q) || i.nameAm.includes(q) || i.description.toLowerCase().includes(q)),
    );
    return [...list].sort((a, b) => {
      if (sortKey === 'name') return a.name.localeCompare(b.name);
      if (sortKey === 'price') return b.priceETB - a.priceETB;
      if (sortKey === 'margin') return marginOf(b.priceETB, b.cogsETB) - marginOf(a.priceETB, a.cogsETB);
      return 0; // revenue: keep seeded order (already ranked)
    });
  }, [items, category, query, sortKey]);

  const avgMargin = items.length ? items.reduce((s, i) => s + marginOf(i.priceETB, i.cogsETB), 0) / items.length : 0;
  const liveCount = items.filter((i) => i.live).length;

  const updateItem = (id: string, patch: Partial<CatalogItem>) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const nudgePrice = (id: string, delta: number) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, priceETB: Math.max(0, i.priceETB + delta) } : i)));

  const applyBulk = (pct: number) => {
    setItems((prev) =>
      prev.map((i) =>
        i.category === 'Flame Spit Suarma' || i.category === 'Fried Chicken'
          ? { ...i, priceETB: Math.round((i.priceETB * (1 + pct / 100)) / 5) * 5 }
          : i,
      ),
    );
    showToast(`+${pct}% applied to Flame Spit & Poultry items (unsaved).`);
  };

  const publishAll = () => {
    if (!pendingIds.length) {
      showToast('Nothing to publish. All prices are already live.');
      return;
    }
    const entries = items
      .filter((i) => pendingIds.includes(i.id))
      .map((i) => {
        const before = published.find((p) => p.id === i.id);
        return {
          initials: 'KH',
          who: 'Kidist Haile (Shift Manager)',
          action: before && before.priceETB !== i.priceETB ? 'Adjusted' : 'Toggled availability of',
          dish: i.name,
          from: before?.priceETB ?? i.priceETB,
          to: i.priceETB,
          when: 'Just now',
          sync: scope === 'all' ? 'All Branches (Ayat, Lebu, Flamingo)' : 'Synced to Flamingo Station',
        };
      });
    setAudit((prev) => [...entries, ...prev]);
    setPublished(items);
    showToast(`${entries.length} change(s) published to QR menus & KDS.`);
  };

  const editing = items.find((i) => i.id === editingId) ?? null;

  return (
    <StaffShell
      active="catalog"
      rightSlot={
        <div className="hidden md:flex items-center gap-2">
          <span className="text-right leading-tight">
            <span className="block text-xs font-extrabold">Kidist Haile</span>
            <span className="block text-[10px] text-[#8C1D18] font-semibold">Shift Manager</span>
          </span>
          <span className="w-8 h-8 rounded-full bg-[#8C1D18] text-white text-[10px] font-black flex items-center justify-center">KH</span>
        </div>
      }
    >
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <p className="text-xs text-[#8A6F66]">Flamingo Branch /</p>
          <h1 className="text-2xl font-black">
            Menu Catalog &amp; Price Manager <span className="text-base font-semibold text-[#A08A82]">(የምናሌ ዋጋ)</span>
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-full bg-white border border-[#E9D4C8] p-0.5" role="group" aria-label="Branch scope">
            <button
              type="button"
              aria-pressed={scope === 'flamingo'}
              onClick={() => setScope('flamingo')}
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${scope === 'flamingo' ? 'bg-[#8C1D18] text-white' : 'text-[#5C4740]'}`}
            >
              📍 Flamingo Only
            </button>
            <button
              type="button"
              aria-pressed={scope === 'all'}
              onClick={() => setScope('all')}
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${scope === 'all' ? 'bg-[#8C1D18] text-white' : 'text-[#5C4740]'}`}
            >
              All Branches (Lebu, Ayat, Flamingo)
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              const id = `c${Date.now()}`;
              setItems((prev) => [
                {
                  id,
                  name: 'New Dish',
                  nameAm: '',
                  description: 'Describe the dish',
                  category: category === 'all' ? 'Fried Chicken' : category,
                  station: 'Fryer #02',
                  priceETB: 300,
                  cogsETB: 120,
                  live: false,
                  badge: { label: 'Draft', tone: 'neutral' },
                },
                ...prev,
              ]);
              setEditingId(id);
            }}
            className="rounded-full bg-[#8C1D18] text-white px-5 py-2.5 text-xs font-bold shadow-sm hover:bg-[#6E1410] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8C1D18]"
          >
            ＋ Add New Dish (አዲስ ምግብ)
          </button>
        </div>
      </div>

      {/* Search + categories */}
      <div className="mb-3">
        <label htmlFor="dish-search" className="sr-only">
          Search dishes
        </label>
        <input
          id="dish-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="🔍  Search dishes (e.g. Suarma, Doro Wat)"
          className="w-full max-w-md rounded-full bg-white border border-[#E9D4C8] px-4 py-2.5 text-sm placeholder-[#A08A82] focus:outline-none focus:ring-2 focus:ring-[#8C1D18]"
        />
      </div>
      <div className="flex flex-wrap gap-2 mb-3" role="tablist" aria-label="Menu categories">
        {(['all', ...CATALOG_CATEGORIES] as const).map((c) => {
          const count = c === 'all' ? items.length : items.filter((i) => i.category === c).length;
          const isActive = category === c;
          return (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setCategory(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition-colors ${
                isActive ? 'bg-[#8C1D18] text-white border-[#8C1D18]' : 'bg-white text-[#5C4740] border-[#E9D4C8] hover:bg-[#FBEDE6]'
              }`}
            >
              {c === 'all' ? 'All Items' : c} <span className="opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Bulk strategy */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#FBEDE6] px-4 py-2.5 mb-5 text-xs">
        <span className="font-extrabold">⚡ Bulk Price Strategy:</span>
        <span className="text-[#5C4740]">
          Selected: <span className="font-bold text-[#8C1D18]">All Flame Spit &amp; Poultry Items</span>
        </span>
        <button type="button" onClick={() => applyBulk(5)} className="rounded-full bg-[#FDF3D8] text-[#9A6B00] font-bold px-2.5 py-1 hover:bg-[#F9E7B5]">
          +5% Poultry Tariff Offset
        </button>
        <button type="button" onClick={() => applyBulk(8)} className="rounded-full bg-[#FDF3D8] text-[#9A6B00] font-bold px-2.5 py-1 hover:bg-[#F9E7B5]">
          +8% Holiday Surge
        </button>
        <span className="ml-auto inline-flex items-center gap-1.5 text-[#1F6B3A] font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1F6B3A]" /> Gateway: Telebirr Live POS Active
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-5">
        <div className="space-y-5 min-w-0">
          {/* KPIs */}
          <Card className="p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Kpi label="Active Dishes" value={`${liveCount}`} unit="Items" foot="Flamingo Counter Ready" />
            <Kpi
              label="Avg Gross Margin"
              value={`${avgMargin.toFixed(1)}%`}
              foot="Target threshold: 52.0%"
              tone={avgMargin >= 52 ? 'green' : 'maroon'}
            />
            <Kpi
              label="Pending Price Edits"
              value={`${pendingIds.length}`}
              unit="Items"
              foot="KDS will refresh immediately"
              badge={pendingIds.length ? 'Unsaved' : undefined}
              tone="maroon"
            />
            <Kpi label="Today's Best Seller" value="Chicken Suarma" foot="84 sold • Stock: 42 wraps left" small />
          </Card>

          {/* Items list */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-black">🍽 Menu Catalog Items</h2>
              <label className="text-xs text-[#8A6F66] flex items-center gap-2">
                Sort by:
                <select
                  value={sortKey}
                  onChange={(e) => setSortKey(e.target.value as SortKey)}
                  className="rounded-full bg-[#FBEDE6] px-3 py-1 text-xs font-bold text-[#2B1A17] focus:outline-none focus:ring-2 focus:ring-[#8C1D18]"
                >
                  <option value="revenue">Highest Revenue</option>
                  <option value="price">Highest Price</option>
                  <option value="margin">Best Margin</option>
                  <option value="name">Name (A–Z)</option>
                </select>
              </label>
            </div>

            {visible.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#8A6F66]">No dishes match your search.</p>
            ) : (
              <ul className="space-y-2.5">
                {visible.map((item) => (
                  <CatalogRow
                    key={item.id}
                    item={item}
                    pending={pendingIds.includes(item.id)}
                    selected={editingId === item.id}
                    onNudge={(d) => nudgePrice(item.id, d)}
                    onToggleLive={() => updateItem(item.id, { live: !item.live })}
                    onEdit={() => setEditingId(item.id)}
                  />
                ))}
              </ul>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-[#8A6F66]">
                Showing {visible.length} of {items.length} items • Ge&apos;ez Unicode Active
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => showToast('Price sheet exported (PDF/Excel).')}
                  className="rounded-full bg-[#FBEDE6] px-4 py-2.5 text-xs font-bold hover:bg-[#F6E0D5]"
                >
                  ⤓ Export Price Sheet (PDF/Excel)
                </button>
                <button
                  type="button"
                  onClick={publishAll}
                  className="rounded-full bg-[#8C1D18] text-white px-4 py-2.5 text-xs font-bold hover:bg-[#6E1410] disabled:opacity-50"
                >
                  ☁ Publish Updates to QR &amp; KDS{pendingIds.length ? ` (${pendingIds.length})` : ''}
                </button>
              </div>
            </div>
          </Card>

          {/* Audit log */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-black">⟲ Recent Price Change Audit Log</h2>
              <span className="text-[11px] text-[#8A6F66]">Auto-logged from Shift POS Terminal #FL-04</span>
            </div>
            <ul className="divide-y divide-[#F6EAE2]">
              {audit.map((a, idx) => (
                <li key={`${a.dish}-${idx}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-[#FBEDE6] text-[#8C1D18] text-[10px] font-black flex items-center justify-center">
                      {a.initials}
                    </span>
                    <span className="text-xs">
                      <span className="block font-extrabold">{a.who}</span>
                      <span className="text-[#5C4740]">
                        {a.action} <b>{a.dish}</b>
                        {a.from !== a.to && (
                          <>
                            {' '}
                            from <s className="text-[#A08A82]">{a.from} ETB</s> to <b className="text-[#1F6B3A]">{a.to} ETB</b>
                          </>
                        )}
                      </span>
                    </span>
                  </span>
                  <span className="text-right text-[11px]">
                    <span className="block font-semibold">{a.when}</span>
                    <span className="block text-[#1F6B3A]">● {a.sync}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {editing ? (
          <EditPanel
            key={editing.id}
            item={editing}
            onClose={() => setEditingId(null)}
            onSave={(patch, toLive) => {
              const next = { ...editing, ...patch };
              updateItem(editing.id, patch);
              if (toLive) {
                const before = published.find((p) => p.id === editing.id);
                setPublished((prev) => (before ? prev.map((p) => (p.id === next.id ? next : p)) : [next, ...prev]));
                if (!before || before.priceETB !== next.priceETB) {
                  setAudit((prev) => [
                    {
                      initials: 'KH',
                      who: 'Kidist Haile (Shift Manager)',
                      action: before ? 'Adjusted' : 'Added',
                      dish: next.name,
                      from: before?.priceETB ?? next.priceETB,
                      to: next.priceETB,
                      when: 'Just now',
                      sync: scope === 'all' ? 'All Branches (Ayat, Lebu, Flamingo)' : 'Synced to Flamingo Station',
                    },
                    ...prev,
                  ]);
                }
                showToast(`${next.name} is live on QR menus & KDS.`);
              } else {
                showToast(`${next.name} saved as draft.`);
              }
            }}
          />
        ) : (
          <Card className="p-6 h-fit text-center text-sm text-[#8A6F66]">
            Select a dish&apos;s ✎ button to edit its photo, price and add-ons.
          </Card>
        )}
      </div>

      <Toast message={toast} />
    </StaffShell>
  );
}

function Kpi({
  label,
  value,
  unit,
  foot,
  badge,
  tone,
  small,
}: {
  label: string;
  value: string;
  unit?: string;
  foot: string;
  badge?: string;
  tone?: 'green' | 'maroon';
  small?: boolean;
}) {
  const color = tone === 'green' ? 'text-[#1F6B3A]' : tone === 'maroon' ? 'text-[#8C1D18]' : 'text-[#2B1A17]';
  return (
    <div>
      <Eyebrow>{label}</Eyebrow>
      <p className={`mt-1 font-black ${small ? 'text-lg' : 'text-3xl'} ${color}`}>
        {value} {unit && <span className="text-base">{unit}</span>}
        {badge && <span className="ml-2 align-middle text-[10px] font-bold rounded-full bg-[#FDECEA] text-[#8C1D18] px-2 py-0.5">{badge}</span>}
      </p>
      <p className="text-[11px] text-[#8A6F66]">{foot}</p>
    </div>
  );
}

function CatalogRow({
  item,
  pending,
  selected,
  onNudge,
  onToggleLive,
  onEdit,
}: {
  item: CatalogItem;
  pending: boolean;
  selected: boolean;
  onNudge: (delta: number) => void;
  onToggleLive: () => void;
  onEdit: () => void;
}) {
  const margin = marginOf(item.priceETB, item.cogsETB);
  const badgeTone =
    item.badge?.tone === 'green'
      ? 'bg-[#E3F1E6] text-[#1F6B3A]'
      : item.badge?.tone === 'gold'
        ? 'bg-[#FDF3D8] text-[#9A6B00]'
        : 'bg-[#F1E2D8] text-[#5C4740]';
  return (
    <li
      className={`flex flex-wrap md:flex-nowrap items-center gap-4 rounded-2xl border p-3 transition-colors ${
        selected ? 'border-[#8C1D18] bg-[#FFF8F4]' : 'border-[#F3E3DA] bg-white'
      }`}
    >
      <div className="relative w-16 h-16 rounded-full overflow-hidden bg-[#FBEDE6] flex-shrink-0 flex items-center justify-center text-2xl">
        {item.imageUrl ? <Image src={item.imageUrl} alt="" fill sizes="64px" className="object-cover" /> : <span aria-hidden="true">🥤</span>}
      </div>
      <div className="flex-1 min-w-[180px]">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-extrabold text-sm">{item.name}</span>
          {item.badge && <span className={`text-[10px] font-bold rounded-full px-2 py-0.5 ${badgeTone}`}>{item.badge.label}</span>}
          {pending && <span className="text-[10px] font-bold rounded-full px-2 py-0.5 bg-[#FDECEA] text-[#8C1D18]">Unsaved</span>}
        </p>
        <p className="text-xs text-[#5C4740]">
          {item.nameAm && <span className="text-[#A08A82]">{item.nameAm} • </span>}
          {item.description}
        </p>
        <p className="mt-1 flex gap-4 text-[10px] text-[#8A6F66]">
          <span>COGS: {item.cogsETB} ETB</span>
          <span>
            Margin: <b className={margin >= 52 ? 'text-[#1F6B3A]' : 'text-[#B4791F]'}>{margin.toFixed(1)}%</b>
          </span>
          <span>Station: {item.station}</span>
        </p>
      </div>
      <div className="text-center">
        <p className="text-[10px] text-[#8A6F66]">Live Menu Price</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Lower ${item.name} price by 10 ETB`}
            onClick={() => onNudge(-10)}
            className="w-7 h-7 rounded-full bg-[#FBEDE6] font-black hover:bg-[#F6E0D5]"
          >
            −
          </button>
          <span className="w-20 text-lg font-black tabular-nums">{item.priceETB} ETB</span>
          <button
            type="button"
            aria-label={`Raise ${item.name} price by 10 ETB`}
            onClick={() => onNudge(10)}
            className="w-7 h-7 rounded-full bg-[#FBEDE6] font-black hover:bg-[#F6E0D5]"
          >
            +
          </button>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <label className="flex flex-col items-center gap-0.5 cursor-pointer">
          <Switch checked={item.live} onChange={onToggleLive} label={`${item.name} station live`} />
          <span className="text-[10px] text-[#8A6F66]">Station Live</span>
        </label>
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${item.name}`}
          className="w-9 h-9 rounded-full bg-[#FBEDE6] hover:bg-[#F6E0D5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C1D18]"
        >
          ✎
        </button>
      </div>
    </li>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative w-10 h-6 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#8C1D18] ${
        checked ? 'bg-[#1F6B3A]' : 'bg-[#D9C8BF]'
      }`}
    >
      <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${checked ? 'left-5' : 'left-1'}`} />
    </button>
  );
}

function EditPanel({
  item,
  onClose,
  onSave,
}: {
  item: CatalogItem;
  onClose: () => void;
  onSave: (patch: Partial<CatalogItem>, toLive: boolean) => void;
}) {
  const [name, setName] = useState(item.name);
  const [nameAm, setNameAm] = useState(item.nameAm);
  const [category, setCategory] = useState<CatalogCategory>(item.category);
  const [station, setStation] = useState(STATIONS.includes(item.station) ? item.station : STATIONS[0]);
  const [price, setPrice] = useState(item.priceETB);
  const [cogs, setCogs] = useState(item.cogsETB);
  const [vat, setVat] = useState(true);
  const [lunchSpecial, setLunchSpecial] = useState(Boolean(item.lunchSpecial));
  const [addons, setAddons] = useState<Addon[]>([
    { id: 'a1', name: 'Extra Teff Injera Roll', priceETB: 25 },
    { id: 'a2', name: 'Awaze Garlic Toum Dip', priceETB: 40 },
    { id: 'a3', name: 'Double Spit Chicken Cut', priceETB: 120 },
  ]);

  const margin = marginOf(price, cogs);
  const priceWithVat = vat ? Math.round(price * (1 + VAT_RATE)) : price;

  const reset = () => {
    setName(item.name);
    setNameAm(item.nameAm);
    setCategory(item.category);
    setPrice(item.priceETB);
    setCogs(item.cogsETB);
    setLunchSpecial(Boolean(item.lunchSpecial));
  };

  const inputCls =
    'w-full rounded-xl bg-[#FBEDE6] px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#8C1D18]';

  return (
    <aside aria-label="Add or edit dish" className="bg-white rounded-3xl border border-[#F3E3DA] shadow-lg p-5 h-fit xl:sticky xl:top-24">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-black">● Add / Edit Dish</h2>
        <div className="flex items-center gap-1">
          <button type="button" onClick={reset} className="rounded-full bg-[#FBEDE6] px-3 py-1 text-[11px] font-bold">
            Reset
          </button>
          <button type="button" onClick={onClose} aria-label="Close editor" className="w-7 h-7 rounded-full hover:bg-[#FBEDE6]">
            ✕
          </button>
        </div>
      </div>

      <div className="mt-3">
        <div className="flex justify-between text-[11px]">
          <span className="font-bold">Dish Presentation Photo</span>
          <span className="text-[#9A6B00]">High-res JPG / PNG</span>
        </div>
        <div className="relative mt-1.5 h-40 rounded-2xl overflow-hidden bg-[#FBEDE6] flex items-center justify-center text-4xl">
          {item.imageUrl ? <Image src={item.imageUrl} alt={item.name} fill sizes="320px" className="object-cover" /> : <span aria-hidden="true">📷</span>}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <label className="text-[11px] font-bold">
          English Name
          <input value={name} onChange={(e) => setName(e.target.value)} className={`${inputCls} mt-1`} />
        </label>
        <label className="text-[11px] font-bold">
          Amharic Name (አማርኛ)
          <input value={nameAm} onChange={(e) => setNameAm(e.target.value)} className={`${inputCls} mt-1`} lang="am" />
        </label>
        <label className="text-[11px] font-bold">
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value as CatalogCategory)} className={`${inputCls} mt-1`}>
            {CATALOG_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="text-[11px] font-bold">
          Kitchen KDS Station
          <select value={station} onChange={(e) => setStation(e.target.value)} className={`${inputCls} mt-1`}>
            {STATIONS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-3 rounded-2xl bg-[#FFF8F4] border border-[#F3E3DA] p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold">Price &amp; Margin Calculator</span>
          <span className={`text-[10px] font-bold rounded-full px-2 py-0.5 ${margin >= 52 ? 'bg-[#1F6B3A] text-white' : 'bg-[#E8B23A] text-[#2B1A17]'}`}>
            {margin.toFixed(1)}% Profit Margin
          </span>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2.5">
          <label className="text-[11px] font-bold">
            Selling Price (ETB)
            <input
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value) || 0)}
              className={`${inputCls} mt-1 text-[#8C1D18] text-lg font-black`}
            />
          </label>
          <label className="text-[11px] font-bold">
            Cost (COGS)
            <input type="number" min={0} value={cogs} onChange={(e) => setCogs(Number(e.target.value) || 0)} className={`${inputCls} mt-1 text-lg font-black`} />
          </label>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-[11px]">
          <span className="text-[#8A6F66]">Quick Adj:</span>
          {[-10, 10, 20, 50].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setPrice((p) => Math.max(0, p + d))}
              className="rounded-full bg-white border border-[#E9D4C8] px-2 py-0.5 font-bold hover:bg-[#FBEDE6]"
            >
              {d > 0 ? `+${d}` : d}
            </button>
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px]">
          <span>
            Includes 15% Ethiopian VAT {vat && <span className="text-[#8A6F66]">→ {priceWithVat} ETB on receipt</span>}
          </span>
          <Switch checked={vat} onChange={() => setVat((v) => !v)} label="Include VAT" />
        </div>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold">Customizer Addons &amp; Upgrades</span>
          <button
            type="button"
            onClick={() => setAddons((a) => [...a, { id: `a${Date.now()}`, name: 'New Addon', priceETB: 20 }])}
            className="text-[11px] font-bold text-[#8C1D18] hover:underline"
          >
            + Add Addon
          </button>
        </div>
        <ul className="mt-2 space-y-1.5">
          {addons.map((a) => (
            <li key={a.id} className="flex items-center gap-2 rounded-xl bg-[#FBEDE6] px-2.5 py-1.5 text-xs">
              <input
                aria-label="Addon name"
                value={a.name}
                onChange={(e) => setAddons((list) => list.map((x) => (x.id === a.id ? { ...x, name: e.target.value } : x)))}
                className="flex-1 bg-transparent font-semibold focus:outline-none"
              />
              <span className="text-[#8A6F66]">+</span>
              <input
                aria-label="Addon price"
                type="number"
                value={a.priceETB}
                onChange={(e) => setAddons((list) => list.map((x) => (x.id === a.id ? { ...x, priceETB: Number(e.target.value) || 0 } : x)))}
                className="w-12 rounded-md bg-white px-1 text-right font-bold text-[#9A6B00] focus:outline-none"
              />
              <span className="text-[10px] text-[#8A6F66]">ETB</span>
              <button
                type="button"
                aria-label={`Remove ${a.name}`}
                onClick={() => setAddons((list) => list.filter((x) => x.id !== a.id))}
                className="text-[#8A6F66] hover:text-[#8C1D18]"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-3 flex items-center justify-between rounded-xl bg-[#FDF3D8] px-3 py-2">
        <span className="text-xs">
          <span className="block font-extrabold">Lunch Rush Special</span>
          <span className="block text-[10px] text-[#8A6F66]">Promote on waiter tablets</span>
        </span>
        <Switch checked={lunchSpecial} onChange={() => setLunchSpecial((v) => !v)} label="Lunch rush special" />
      </div>

      <button
        type="button"
        onClick={() => onSave({ name, nameAm, category, station, priceETB: price, cogsETB: cogs, lunchSpecial, live: true }, true)}
        className="mt-4 w-full rounded-full bg-[#8C1D18] text-white py-3 text-sm font-bold hover:bg-[#6E1410]"
      >
        ✓ Save &amp; Publish to Live Menus
      </button>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onSave({ name, nameAm, category, station, priceETB: price, cogsETB: cogs, lunchSpecial, live: false }, false)}
          className="rounded-full bg-[#FBEDE6] py-2 text-xs font-bold hover:bg-[#F6E0D5]"
        >
          Save as Draft
        </button>
        <button type="button" onClick={onClose} className="rounded-full py-2 text-xs font-bold text-[#5C4740] hover:bg-[#FBEDE6]">
          Cancel
        </button>
      </div>
    </aside>
  );
}

export default MenuCatalogView;
