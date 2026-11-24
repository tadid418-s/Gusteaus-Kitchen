'use client';

import React, { useState } from 'react';
import { StaffShell, Card, Eyebrow, Toast, useClock, useToast } from '../components/staff/StaffShell';
import {
  FLOOR_TABLES,
  FLOOR_ZONES,
  FloorTable,
  FloorTableStatus,
  PAYMENT_LOG,
  SALES_CURVE,
  STAFF_PERFORMANCE,
  TOP_DISHES,
  formatETB,
} from '../data/staff-ops-data';

const STATUS_STYLE: Record<FloorTableStatus, { dot: string; card: string; label: string; text: string }> = {
  available: { dot: 'bg-[#1F6B3A]', card: 'bg-white border-[#F1E2D8]', label: 'Available', text: 'text-[#1F6B3A]' },
  eating: { dot: 'bg-[#8C1D18]', card: 'bg-white border-[#F1E2D8]', label: 'Eating / Seated', text: 'text-[#8C1D18]' },
  prep: { dot: 'bg-[#8C1D18]', card: 'bg-white border-[#F1E2D8]', label: 'In Prep', text: 'text-[#B4521F]' },
  bill: { dot: 'bg-[#E8B23A]', card: 'bg-[#FDF3D8] border-[#F3D78A]', label: 'Bill Requested / Unpaid', text: 'text-[#9A6B00]' },
  ready: { dot: 'bg-[#2BA6DE]', card: 'bg-[#DDF1FB] border-[#9ED6F0]', label: 'Food Ready', text: 'text-[#1679A8]' },
  reserved: { dot: 'bg-[#A08A82]', card: 'bg-white border-[#F1E2D8]', label: 'Reserved', text: 'text-[#8A6F66]' },
};

const LEGEND: FloorTableStatus[] = ['available', 'eating', 'bill', 'ready', 'reserved'];

export function ManagerDashboardView() {
  const now = useClock();
  const [toast, showToast] = useToast();
  const [selectedId, setSelectedId] = useState('T-07');
  const [range, setRange] = useState<'today' | 'yesterday'>('today');

  const selected = FLOOR_TABLES.find((t) => t.id === selectedId) ?? FLOOR_TABLES[0];
  const occupied = FLOOR_TABLES.filter((t) => t.status !== 'available' && t.status !== 'reserved').length;
  const readyToSeat = FLOOR_TABLES.filter((t) => t.status === 'available').length;

  return (
    <StaffShell
      active="manager"
      rightSlot={
        <span className="hidden md:inline text-xs font-semibold text-[#5C4740] tabular-nums">
          {now ? now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '--:--:--'} EAT
        </span>
      }
    >
      {/* Outpost + manager strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-white rounded-2xl border border-[#F3E3DA] px-4 py-2">
            <Eyebrow>Active Outpost</Eyebrow>
            <p className="text-sm font-extrabold text-[#8C1D18]">Flamingo Branch</p>
          </div>
          <div className="bg-white rounded-2xl border border-[#F3E3DA] px-4 py-2 flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#E8B23A] text-[#2B1A17] text-xs font-black flex items-center justify-center">KH</span>
            <div>
              <Eyebrow>Duty Manager</Eyebrow>
              <p className="text-sm font-extrabold">Kidist Haile</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 bg-[#E3F1E6] text-[#1F6B3A] text-[11px] font-bold rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1F6B3A] animate-pulse" /> LUNCH RUSH ACTIVE
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => showToast('Synced live data from all stations.')}
            className="rounded-full border border-[#E9D4C8] bg-white px-4 py-2 text-xs font-bold hover:bg-[#FBEDE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C1D18]"
          >
            ⟳ Instant Sync
          </button>
          <button
            type="button"
            onClick={() => showToast('Z-Report sent to the counter printer.')}
            className="rounded-full bg-[#8C1D18] text-white px-4 py-2 text-xs font-bold hover:bg-[#6E1410] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8C1D18]"
          >
            🖨 Z-Report Print
          </button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        <Card className="p-5">
          <div className="flex items-start justify-between">
            <Eyebrow>Daily Net Revenue</Eyebrow>
            <span className="text-[10px] font-bold bg-[#E3F1E6] text-[#1F6B3A] rounded-full px-2 py-0.5">↗ 18%</span>
          </div>
          <p className="mt-2 text-4xl font-black text-[#8C1D18] tabular-nums">
            48,250 <span className="text-sm font-bold">ETB</span>
          </p>
          <div className="mt-3 flex h-2 rounded-full overflow-hidden" aria-hidden="true">
            <span className="bg-[#2BA6DE]" style={{ width: '68%' }} />
            <span className="bg-[#E8B23A]" style={{ width: '22%' }} />
            <span className="bg-[#8C1D18]" style={{ width: '10%' }} />
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] font-semibold text-[#8A6F66]">
            <span>Telebirr 68%</span>
            <span>Cash 22%</span>
            <span>CBE 10%</span>
          </div>
          <p className="mt-1 text-[10px] text-right text-[#8A6F66]">114 Total Orders Placed</p>
        </Card>

        <Card className="p-5">
          <Eyebrow>Floor Density</Eyebrow>
          <p className="mt-2 text-4xl font-black tabular-nums">
            {occupied} <span className="text-base font-bold text-[#5C4740]">/ {FLOOR_TABLES.length} Tables</span>
          </p>
          <div className="mt-3 flex justify-between text-[11px] font-semibold">
            <span className="text-[#8A6F66]">Occupancy Rate</span>
            <span className="text-[#8C1D18]">{Math.round((occupied / FLOOR_TABLES.length) * 100)}% Capacity</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-[#FBEDE6] overflow-hidden">
            <span className="block h-full bg-[#8C1D18]" style={{ width: `${(occupied / FLOOR_TABLES.length) * 100}%` }} />
          </div>
          <p className="mt-1.5 text-[11px] font-semibold text-[#1F6B3A]">{readyToSeat} Ready for Immediate Seating</p>
        </Card>

        <Card className="p-5">
          <Eyebrow>Takeaway Hub</Eyebrow>
          <p className="mt-2 text-4xl font-black text-[#B4791F] tabular-nums">
            26 <span className="text-base font-bold text-[#5C4740]">Bags</span>
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
            <span className="rounded-full bg-[#E3F1E6] text-[#1F6B3A] px-2.5 py-1">● 22 Dispatched</span>
            <span className="rounded-full bg-[#FDF3D8] text-[#9A6B00] px-2.5 py-1">● 4 In Packing</span>
          </div>
        </Card>

        <Card className="p-5">
          <Eyebrow>Avg Table Turnover</Eyebrow>
          <p className="mt-2 text-4xl font-black text-[#1F6B3A] tabular-nums">
            42 <span className="text-base font-bold text-[#5C4740]">Minutes</span>
          </p>
          <p className="mt-4 text-[11px] font-semibold text-[#8A6F66]">
            Target: &lt; 45m • <span className="text-[#1F6B3A]">3m Faster Than Standard</span>
          </p>
        </Card>
      </div>

      {/* Floor grid + detail */}
      <Card className="p-5 sm:p-7 mb-5">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <h2 className="text-2xl font-black leading-tight">Floor Grid &amp; Real-Time Table Matrix</h2>
            <p className="text-xs text-[#8A6F66] mt-1">Tap any station to reveal ticket specifics &amp; waiter action</p>
          </div>
          <ul className="flex flex-wrap gap-2" aria-label="Table status legend">
            {LEGEND.map((s) => (
              <li key={s} className="inline-flex items-center gap-1.5 rounded-full bg-[#FBEDE6] px-2.5 py-1 text-[10px] font-bold">
                <span className={`w-2 h-2 rounded-full ${STATUS_STYLE[s].dot}`} />
                {STATUS_STYLE[s].label}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-5">
          <div className="space-y-4">
            {FLOOR_ZONES.map((zone) => (
              <div key={zone.id} className="rounded-2xl bg-[#FBEDE6]/70 p-3.5">
                <div className="flex items-center justify-between mb-2.5 px-1">
                  <h3 className="text-sm font-extrabold">
                    {zone.name} <span className="font-semibold text-[#A08A82]">({zone.nameAm})</span>
                  </h3>
                  <span className="text-[10px] font-semibold text-[#8A6F66]">{zone.range}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
                  {FLOOR_TABLES.filter((t) => t.zone === zone.id).map((t) => (
                    <TableTile key={t.id} table={t} selected={t.id === selectedId} onSelect={() => setSelectedId(t.id)} />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <TableDetail table={selected} onAction={showToast} />
        </div>
      </Card>

      {/* Sales + dishes */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-5 mb-5">
        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <Eyebrow>Hourly Throughput</Eyebrow>
              <h2 className="text-xl font-black">Sales &amp; Rush Velocity</h2>
            </div>
            <div className="flex rounded-full bg-[#FBEDE6] p-0.5" role="group" aria-label="Sales range">
              {(['today', 'yesterday'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={range === r}
                  onClick={() => setRange(r)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize ${
                    range === r ? 'bg-[#8C1D18] text-white' : 'text-[#5C4740]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <SalesChart range={range} />
          <div className="mt-2 flex justify-between text-[11px] font-semibold text-[#5C4740]">
            <span>Kitchen Ticket Velocity: 7.2 tickets/minute</span>
            <span className="text-[#1F6B3A]">✓ KDS Load Balanced</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <Eyebrow>Kitchen Volume</Eyebrow>
              <h2 className="text-xl font-black">Top Moving Dishes</h2>
            </div>
            <span className="text-[11px] font-bold text-[#9A6B00]">84% Stock Utilized</span>
          </div>
          <ol className="mt-4 space-y-4">
            {TOP_DISHES.map((d) => {
              const bar = d.rank === 1 ? 'bg-[#8C1D18]' : d.rank === 2 ? 'bg-[#E8B23A]' : 'bg-[#1F6B3A]';
              return (
                <li key={d.rank}>
                  <div className="flex items-center justify-between text-sm font-bold">
                    <span className="flex items-center gap-2">
                      <span className={`w-5 h-5 rounded-full text-[10px] text-white flex items-center justify-center ${bar}`}>{d.rank}</span>
                      {d.name}
                    </span>
                    <span>
                      <span className="text-[#8C1D18] text-base font-black">{d.orders}</span>{' '}
                      <span className="text-[10px] text-[#8A6F66]">orders</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-[#FBEDE6] overflow-hidden">
                    <span className={`block h-full ${bar}`} style={{ width: `${d.pct}%` }} />
                  </div>
                  <p className="mt-1 text-right text-[10px] text-[#8A6F66]">{d.revenueETB.toLocaleString()} ETB generated</p>
                </li>
              );
            })}
          </ol>
          <div className="mt-4 flex items-center justify-between rounded-xl bg-[#FDF3D8] px-3 py-2 text-[11px] font-bold">
            <span>Raw Marinated Poultry Reserve: 32kg left</span>
            <span className="text-[#1F6B3A]">Stable</span>
          </div>
        </Card>
      </div>

      {/* Staff + payments */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-5">
        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <Eyebrow>Service Cadence</Eyebrow>
              <h2 className="text-xl font-black">Staff Performance</h2>
            </div>
            <span className="text-[10px] font-bold bg-[#E3F1E6] text-[#1F6B3A] rounded-full px-2.5 py-1">6 Servers On Floor</span>
          </div>
          <ul className="mt-4 space-y-2">
            {STAFF_PERFORMANCE.map((s) => {
              const avatar =
                s.tone === 'maroon' ? 'bg-[#8C1D18] text-white' : s.tone === 'gold' ? 'bg-[#E8B23A] text-[#2B1A17]' : 'bg-[#F1E2D8] text-[#5C4740]';
              const slow = s.avgPickupMin > 4;
              return (
                <li key={s.name} className="flex items-center justify-between rounded-xl bg-[#FBEDE6]/70 px-3 py-2.5">
                  <span className="flex items-center gap-3">
                    <span className={`w-9 h-9 rounded-full text-xs font-black flex items-center justify-center ${avatar}`}>{s.initials}</span>
                    <span>
                      <span className="block text-sm font-extrabold">{s.name}</span>
                      <span className="block text-[11px] text-[#8A6F66]">{s.tables}</span>
                    </span>
                  </span>
                  <span className="text-right">
                    <span className={`block text-lg font-black ${slow ? 'text-[#B4791F]' : 'text-[#8C1D18]'}`}>{s.avgPickupMin} min</span>
                    <span className="block text-[10px] text-[#8A6F66]">Avg Pickup</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 rounded-xl border border-[#F3C2BC] bg-[#FDECEA] px-3 py-2.5 text-[11px]">
            <p className="font-bold text-[#8C1D18]">⚠ Ticket Station Alert: Grill Line 2</p>
            <p className="text-[#5C4740]">Average fry queue currently +3 mins above standard lunch rush SLA.</p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <Eyebrow>Cashier &amp; QR Stream</Eyebrow>
              <h2 className="text-xl font-black">Live Payment Log</h2>
            </div>
            <button
              type="button"
              aria-label="Refresh payment log"
              onClick={() => showToast('Payment log refreshed.')}
              className="w-8 h-8 rounded-full hover:bg-[#FBEDE6] text-[#5C4740]"
            >
              ⟳
            </button>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-wider text-[#8A6F66]">
                  <th className="py-2 font-bold">Ticket / Table</th>
                  <th className="py-2 font-bold">Method</th>
                  <th className="py-2 font-bold">Ordered By</th>
                  <th className="py-2 font-bold">Items Summary</th>
                  <th className="py-2 font-bold text-right">Total</th>
                  <th className="py-2 font-bold text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {PAYMENT_LOG.map((p) => {
                  const dot = p.method === 'Telebirr QR' ? 'bg-[#2BA6DE]' : p.method === 'Cash Register' ? 'bg-[#E8B23A]' : 'bg-[#1F6B3A]';
                  return (
                    <tr key={p.ticket} className="border-t border-[#F6EAE2]">
                      <td className="py-2.5">
                        <span className="block font-extrabold">
                          {p.ticket} • {p.where}
                        </span>
                        <span className="block text-[11px] text-[#8A6F66]">{p.time}</span>
                      </td>
                      <td className="py-2.5 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                          {p.method}
                        </span>
                      </td>
                      <td className="py-2.5 text-[11px] font-semibold">
                        <span
                          className={`rounded-full px-2 py-0.5 ${
                            p.orderedBy === 'Waiter' ? 'bg-[#F1E2D8] text-[#5C4740]' : 'bg-[#EFE8FA] text-[#6B4FA0]'
                          }`}
                        >
                          {p.orderedBy === 'Waiter' ? '🧑‍🍳' : p.orderedBy === 'Customer (QR)' ? '📱' : '🌐'} {p.orderedBy}
                        </span>
                      </td>
                      <td className="py-2.5 text-xs text-[#5C4740]">{p.summary}</td>
                      <td className="py-2.5 text-right font-black tabular-nums">{formatETB(p.totalETB)}</td>
                      <td className="py-2.5 text-right">
                        <span
                          className={`text-[10px] font-bold rounded-md px-2 py-0.5 ${
                            p.status === 'Paid' ? 'bg-[#E3F1E6] text-[#1F6B3A]' : 'bg-[#FDF3D8] text-[#9A6B00]'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex justify-between text-[11px]">
            <span className="text-[#8A6F66]">Showing latest 4 of 114 entries today</span>
            <button type="button" onClick={() => showToast('Opening full transaction ledger…')} className="font-bold text-[#8C1D18] hover:underline">
              View Complete Transaction Ledger →
            </button>
          </div>
        </Card>
      </div>

      <Toast message={toast} />
    </StaffShell>
  );
}

function TableTile({ table, selected, onSelect }: { table: FloorTable; selected: boolean; onSelect: () => void }) {
  const s = STATUS_STYLE[table.status];
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`${table.label}, ${s.label}${table.amountETB ? `, ${table.amountETB} ETB` : ''}`}
      className={`text-left rounded-xl border px-3 py-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C1D18] ${s.card} ${
        selected ? 'ring-2 ring-[#8C1D18] shadow-md' : 'hover:shadow-sm'
      }`}
    >
      <span className="flex items-center justify-between">
        <span className="text-sm font-black">{table.label}</span>
        <span className={`w-2 h-2 rounded-full ${s.dot}`} />
      </span>
      <span className={`block text-[11px] font-bold ${s.text}`}>{table.detail}</span>
      {table.orderedBy && (
        <span className="block text-[10px] font-semibold text-[#6B4FA0]">
          {table.orderedBy === 'customer-qr' ? '📱 Guest via QR' : '🧑‍🍳 Waiter order'}
        </span>
      )}
      {table.amountETB !== undefined && (
        <span className="block text-[10px] text-[#5C4740]">
          {table.amountETB.toLocaleString()} ETB{table.server ? ` • ${table.server}` : ''}
        </span>
      )}
    </button>
  );
}

function TableDetail({ table, onAction }: { table: FloorTable; onAction: (msg: string) => void }) {
  const s = STATUS_STYLE[table.status];
  const subtotal = table.ticket?.reduce((sum, i) => sum + i.priceETB, 0) ?? table.amountETB ?? 0;
  return (
    <aside aria-label={`${table.label} details`} className="rounded-2xl bg-[#FBEDE6] p-4 flex flex-col">
      <div className="flex items-start justify-between">
        <div>
          <span className={`inline-block text-[10px] font-bold uppercase rounded-full bg-white px-2 py-0.5 ${s.text}`}>{s.label}</span>
          <h3 className="mt-1 text-2xl font-black">Table {table.label.replace('T-', '').replace(' VIP', '')}</h3>
          <p className="text-[11px] text-[#8A6F66]">
            Zone: {FLOOR_ZONES.find((z) => z.id === table.zone)?.name}
            {table.seatedMins ? ` • Seated ${table.seatedMins} mins ago` : ` • ${table.seats} seats`}
          </p>
        </div>
        <span className={`w-9 h-9 rounded-full flex items-center justify-center text-white ${s.dot}`} aria-hidden="true">
          🔔
        </span>
      </div>

      {table.server && table.ticket && (
        <div className="mt-3 flex items-center justify-between rounded-xl bg-white px-3 py-2">
          <span className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-[#8C1D18] text-white text-[10px] font-black flex items-center justify-center">YG</span>
            <span>
              <span className="block text-[10px] text-[#8A6F66]">Assigned Server</span>
              <span className="block text-xs font-extrabold">{table.server}</span>
            </span>
          </span>
          <span className="text-[10px] font-bold text-[#1F6B3A] bg-[#E3F1E6] rounded-full px-2 py-0.5">Notified 2m ago</span>
        </div>
      )}

      {table.orderedBy && (
        <p className="mt-3 rounded-xl bg-white px-3 py-2 text-xs">
          <span className="text-[#8A6F66]">Ordered by: </span>
          <b className={table.orderedBy === 'customer-qr' ? 'text-[#6B4FA0]' : ''}>
            {table.orderedBy === 'customer-qr'
              ? `📱 Customer, via the ${table.label} QR menu (no waiter)`
              : `🧑‍🍳 Waiter${table.server ? ` · ${table.server}` : ''}`}
          </b>
        </p>
      )}

      <div className="mt-3 rounded-xl bg-white p-3 flex-1">
        {table.ticket ? (
          <>
            <p className="text-[10px] font-bold uppercase text-[#8A6F66]">Ticket #BGS-088 Items</p>
            <ul className="mt-2 space-y-2">
              {table.ticket.map((i) => (
                <li key={i.name} className="flex items-start justify-between gap-2 text-xs">
                  <span>
                    <span className="font-black text-[#8C1D18]">{i.qty}×</span> <span className="font-semibold">{i.name}</span>
                    {i.nameAm && <span className="block text-[10px] text-[#A08A82]">({i.nameAm})</span>}
                  </span>
                  <span className="font-bold whitespace-nowrap">{i.priceETB} ETB</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-xs text-[#8A6F66]">
            {table.status === 'available'
              ? 'Table is sanitized and ready for the next party.'
              : table.status === 'reserved'
                ? `Reserved: ${table.detail}`
                : `${table.detail}. Server: ${table.server ?? 'Unassigned'}.`}
          </p>
        )}
        <div className="mt-3 pt-2 border-t border-[#F6EAE2] flex justify-between items-baseline">
          <span className="text-sm font-extrabold">Total Subtotal</span>
          <span className="text-lg font-black text-[#8C1D18]">{formatETB(subtotal)}</span>
        </div>
      </div>

      {table.alert && (
        <div className="mt-3 rounded-xl bg-[#FDF3D8] border border-[#F3D78A] p-2.5 text-[11px]">
          <p className="font-bold text-[#9A6B00]">⚠ Attention {table.label} Alert</p>
          <p className="text-[#5C4740]">{table.alert}</p>
        </div>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onAction(`Runner dispatched to ${table.label}.`)}
          className="rounded-full bg-[#8C1D18] text-white text-xs font-bold py-2.5 hover:bg-[#6E1410]"
        >
          Dispatch Runner
        </button>
        <button
          type="button"
          onClick={() => onAction(`Bill for ${table.label} sent to printer.`)}
          className="rounded-full bg-white border border-[#E9D4C8] text-xs font-bold py-2.5 hover:bg-[#FFF8F4]"
        >
          Split / Print Bill
        </button>
      </div>
    </aside>
  );
}

function SalesChart({ range }: { range: 'today' | 'yesterday' }) {
  const W = 560;
  const H = 180;
  const PAD = 8;
  const primary = range === 'today' ? SALES_CURVE.today : SALES_CURVE.yesterday;
  const secondary = range === 'today' ? SALES_CURVE.yesterday : SALES_CURVE.today;
  const max = Math.max(...SALES_CURVE.today, ...SALES_CURVE.yesterday) * 1.15;

  const toPoints = (vals: number[]) =>
    vals.map((v, i) => [PAD + (i * (W - PAD * 2)) / (vals.length - 1), H - (v / max) * (H - PAD)] as const);

  const smooth = (pts: readonly (readonly [number, number])[]) =>
    pts.reduce((d, [x, y], i) => {
      if (i === 0) return `M ${x} ${y}`;
      const [px, py] = pts[i - 1];
      const cx = (px + x) / 2;
      return `${d} C ${cx} ${py}, ${cx} ${y}, ${x} ${y}`;
    }, '');

  const pPts = toPoints(primary);
  const sPts = toPoints(secondary);
  const peakIdx = primary.indexOf(Math.max(...primary));
  const [peakX, peakY] = pPts[peakIdx];
  const line = smooth(pPts);

  return (
    <figure className="mt-4">
      <svg viewBox={`0 0 ${W} ${H + 4}`} className="w-full h-auto" role="img" aria-label={`Hourly sales for ${range}, peaking at ${SALES_CURVE.labels[peakIdx]}`}>
        <defs>
          <linearGradient id="salesFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#8C1D18" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#8C1D18" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <rect x={pPts[2][0] - 20} y={0} width={pPts[3][0] - pPts[2][0] + 40} height={H} fill="#E8B23A" opacity="0.18" rx="6" />
        <path d={`${line} L ${W - PAD} ${H} L ${PAD} ${H} Z`} fill="url(#salesFill)" />
        <path d={smooth(sPts)} fill="none" stroke="#A08A82" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d={line} fill="none" stroke="#8C1D18" strokeWidth="2.5" />
        <circle cx={peakX} cy={peakY} r="5" fill="#8C1D18" stroke="#fff" strokeWidth="2" />
        <g transform={`translate(${Math.min(Math.max(peakX - 60, 0), W - 120)}, ${Math.max(peakY - 30, 0)})`}>
          <rect width="120" height="20" rx="10" fill="#8C1D18" />
          <text x="60" y="14" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">
            Peak Rush ({SALES_CURVE.labels[peakIdx]})
          </text>
        </g>
      </svg>
      <figcaption className="flex justify-between text-[10px] text-[#8A6F66] mt-1">
        {SALES_CURVE.labels.map((l, i) => (
          <span key={l} className={i === peakIdx ? 'font-bold text-[#8C1D18]' : ''}>
            {l}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

export default ManagerDashboardView;
