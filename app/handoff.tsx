'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { StaffShell, Card, Toast, useToast } from '../components/staff/StaffShell';
import { PICKUP_QUEUE, PickupOrder, formatETB } from '../data/staff-ops-data';

const formatToken = (digits: string) => {
  const padded = digits.padEnd(6, '•');
  return `${padded.slice(0, 3)} - ${padded.slice(3)}`;
};

export function PickupHandoffView() {
  const [toast, showToast] = useToast();
  const [queue, setQueue] = useState<PickupOrder[]>(PICKUP_QUEUE);
  const [code, setCode] = useState('492815');
  const [error, setError] = useState<string | null>(null);
  const [matchedId, setMatchedId] = useState<string | null>('#BGS-7048');
  const [scanInput, setScanInput] = useState('BGS-7048');
  const [autoPrint, setAutoPrint] = useState(true);
  const [doneToday, setDoneToday] = useState(42);

  const matched = queue.find((o) => o.id === matchedId) ?? null;
  const others = queue.filter((o) => o.id !== matchedId);

  const press = (d: string) => {
    setError(null);
    setCode((c) => (c.length >= 6 ? c : c + d));
  };

  const matchCode = () => {
    if (code.length !== 6) {
      setError('Enter all 6 digits of the customer code.');
      return;
    }
    const hit = queue.find((o) => o.token === code);
    if (!hit) {
      setMatchedId(null);
      setError('No ready order matches this code.');
      return;
    }
    setError(null);
    setMatchedId(hit.id);
  };

  const verifyScan = () => {
    const id = scanInput.trim().toUpperCase().replace(/^#?/, '#');
    const hit = queue.find((o) => o.id === id);
    if (!hit) {
      showToast(`No ready order found for ${id}.`);
      return;
    }
    setMatchedId(hit.id);
    setCode(hit.token);
    setError(null);
  };

  const verified = matched !== null && code === matched.token;

  const release = () => {
    if (!matched || !verified) return;
    setQueue((q) => q.filter((o) => o.id !== matched.id));
    setDoneToday((n) => n + 1);
    showToast(`${matched.id} handed to ${matched.customer}.${autoPrint ? ' Bag seal printed.' : ''}`);
    setMatchedId(null);
    setCode('');
  };

  return (
    <StaffShell active="handoff">
      {/* Title + stats */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-[#8C1D18] text-white flex items-center justify-center text-xl" aria-hidden="true">
            🛍
          </span>
          <div>
            <h1 className="text-2xl font-black">
              Pickup Counter Dispatch <span className="text-base font-semibold text-[#A08A82]">(መረከቢያ)</span>
            </h1>
            <p className="text-[11px] text-[#8A6F66]">
              <span className="text-[#1F6B3A]">●</span> Counter Tablet Station #02 • <span className="text-[#9A6B00]">●</span> Strict Release
              Protocol
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Stat value={queue.length} label="Ready" tone="gold" />
          <Stat value={4} label="In Kitchen" tone="neutral" />
          <Stat value={doneToday} label="Done Today" tone="green" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-5">
        {/* LEFT: code entry + scanner */}
        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold">⌨ Enter Customer Code</h2>
              <span className="text-[10px] font-bold rounded-full bg-[#FBEDE6] text-[#8C1D18] px-2 py-0.5">6-DIGIT SECURE</span>
            </div>
            <div className="mt-3 rounded-2xl bg-[#FBEDE6] py-4 text-center">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#8A6F66]">Verification Token</p>
              <p className="mt-1 font-mono text-4xl font-black tracking-widest text-[#8C1D18]" aria-live="polite">
                {formatToken(code)}
              </p>
              {error ? (
                <p className="mt-1 text-[11px] font-bold text-[#B42318]" role="alert">
                  {error}
                </p>
              ) : matched && matched.token === code ? (
                <p className="mt-1 text-[11px] font-bold text-[#1F6B3A]">✓ Matched Order {matched.id}</p>
              ) : (
                <p className="mt-1 text-[11px] text-[#8A6F66]">Ask the customer for the code from their SMS</p>
              )}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                <KeypadButton key={d} onClick={() => press(d)}>
                  {d}
                </KeypadButton>
              ))}
              <button
                type="button"
                onClick={() => {
                  setCode('');
                  setError(null);
                }}
                className="h-12 rounded-xl bg-[#FDECEA] text-[#8C1D18] text-sm font-bold hover:bg-[#FAD9D5]"
              >
                ⌫ Clear
              </button>
              <KeypadButton onClick={() => press('0')}>0</KeypadButton>
              <button
                type="button"
                onClick={matchCode}
                className="h-12 rounded-xl bg-[#8C1D18] text-white text-sm font-bold hover:bg-[#6E1410]"
              >
                🔍 Match
              </button>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold">⌗ Optical Phone Pass Scanner</h2>
              <span className="text-[10px] font-bold text-[#1F6B3A]">● Live Video Feeder</span>
            </div>
            <div className="relative mt-3 h-40 rounded-2xl overflow-hidden bg-[#2B1A17]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#5C4740_0%,#2B1A17_70%)]" />
              <div className="absolute inset-x-0 top-1/2 h-px bg-[#E5484D] shadow-[0_0_8px_#E5484D]" />
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 border-2 border-dashed border-[#E8B23A] rounded-lg flex items-center justify-center">
                <span className="text-[10px] font-bold text-white">Scan Pass QR</span>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <label htmlFor="scan-input" className="sr-only">
                Order number from pass
              </label>
              <input
                id="scan-input"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && verifyScan()}
                className="flex-1 rounded-full bg-[#FBEDE6] px-4 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#8C1D18]"
              />
              <button type="button" onClick={verifyScan} className="rounded-full bg-[#F1E2D8] px-4 text-xs font-bold hover:bg-[#E9D4C8]">
                Verify
              </button>
            </div>
          </Card>

          <Card className="p-4 flex items-center justify-between">
            <span className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-[#FBEDE6] flex items-center justify-center" aria-hidden="true">
                🖨
              </span>
              <span>
                <span className="block text-sm font-extrabold">Auto-Print Bag Seal</span>
                <span className="block text-[10px] text-[#1F6B3A]">● Bixolon SRP-350</span>
              </span>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={autoPrint}
              aria-label="Auto-print bag seal"
              onClick={() => setAutoPrint((v) => !v)}
              className={`relative w-11 h-6 rounded-full transition-colors ${autoPrint ? 'bg-[#1F6B3A]' : 'bg-[#D9C8BF]'}`}
            >
              <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${autoPrint ? 'left-6' : 'left-1'}`} />
            </button>
          </Card>
        </div>

        {/* RIGHT: matched order + queue */}
        <div className="space-y-5 min-w-0">
          {matched ? (
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-mono text-3xl font-black text-[#8C1D18]">
                  {matched.id}
                  <span
                    className={`font-sans text-[10px] font-bold rounded-full px-2.5 py-1 ${
                      verified ? 'bg-[#1F6B3A] text-white' : 'bg-[#FDF3D8] text-[#9A6B00]'
                    }`}
                  >
                    {verified ? '✓ MATCHED' : 'SELECTED'}
                  </span>
                </h2>
                <span className="rounded-full bg-[#FBEDE6] px-3 py-1 text-xs font-bold">👤 {matched.customer}</span>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-3 rounded-2xl bg-[#FBEDE6] p-3">
                  <span className="w-10 h-10 rounded-xl bg-[#1F6B3A] text-white flex items-center justify-center" aria-hidden="true">
                    ⌨
                  </span>
                  <span>
                    <span className="block text-[10px] text-[#8A6F66]">Matched Token</span>
                    <span className="block font-mono text-lg font-black">{verified ? formatToken(matched.token) : '••• - •••'}</span>
                    {verified ? (
                      <span className="block text-[10px] font-bold text-[#1F6B3A]">✓ Verified in System</span>
                    ) : (
                      <span className="block text-[10px] font-bold text-[#9A6B00]">Awaiting code match</span>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-[#FBEDE6] p-3">
                  <span className="w-10 h-10 rounded-full bg-[#2BA6DE] text-white font-black flex items-center justify-center text-sm" aria-hidden="true">
                    {matched.paidVia === 'Telebirr' ? 'tb' : '₿'}
                  </span>
                  <span>
                    <span className="block text-lg font-black">
                      {formatETB(matched.totalETB)}{' '}
                      <span className="text-[10px] font-bold rounded bg-[#1F6B3A] text-white px-1.5 py-0.5 align-middle">PAID</span>
                    </span>
                    <span className="block text-[10px] text-[#8A6F66]">
                      {matched.paidVia} {matched.paymentRef} • <span className="text-[#1F6B3A] font-bold">Safe to Release</span>
                    </span>
                  </span>
                </div>
              </div>

              <p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-[#8A6F66]">
                Bag Contents ({matched.items.reduce((s, i) => s + i.qty, 0)} items)
              </p>
              <ul className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                {matched.items.map((i) => (
                  <li key={i.name} className="flex items-center gap-2 rounded-xl bg-[#FFF8F4] border border-[#F3E3DA] p-2">
                    <span className="relative w-10 h-10 rounded-lg overflow-hidden bg-[#FBEDE6] flex items-center justify-center flex-shrink-0">
                      {i.imageUrl ? <Image src={i.imageUrl} alt="" fill sizes="40px" className="object-cover" /> : <span aria-hidden="true">🥤</span>}
                    </span>
                    <span className="text-sm font-bold">
                      {i.qty}× {i.name}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap justify-between gap-2 text-[11px] text-[#8A6F66]">
                <span>📦 Packed in {matched.shelf ?? 'Driver Bay'}</span>
                <span>{matched.packedAt}</span>
              </div>

              <button
                type="button"
                onClick={release}
                disabled={!verified}
                className="mt-4 w-full rounded-full bg-[#8C1D18] text-white py-3.5 text-sm font-bold shadow-sm hover:bg-[#6E1410] disabled:bg-[#C9A9A2] disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8C1D18]"
              >
                ✓ Confirm Handover &amp; Release Order
              </button>
              {!verified && (
                <p className="mt-2 text-center text-[11px] font-semibold text-[#9A6B00]">
                  Enter the customer&apos;s 6-digit code and press Match to unlock release.
                </p>
              )}
            </Card>
          ) : (
            <Card className="p-10 text-center">
              <p className="text-lg font-black">No order matched yet</p>
              <p className="mt-1 text-sm text-[#8A6F66]">
                Enter the customer&apos;s 6-digit code, scan their pass, or pick an order from the queue below.
              </p>
            </Card>
          )}

          <section aria-labelledby="ready-heading">
            <div className="flex items-center justify-between mb-2">
              <h2 id="ready-heading" className="text-lg font-black">
                Ready for Pickup{' '}
                <span className="ml-1 inline-flex w-5 h-5 items-center justify-center rounded-full bg-[#E8B23A] text-[10px] text-[#2B1A17]">
                  {others.length}
                </span>
              </h2>
              <span className="text-[11px] text-[#8A6F66]">Tap card to verify or inspect</span>
            </div>
            {others.length === 0 ? (
              <Card className="p-6 text-center text-sm text-[#8A6F66]">Queue is clear. Nice work!</Card>
            ) : (
              <ul className="space-y-2.5">
                {others.map((o) => {
                  const late = o.readyMins >= 8;
                  return (
                    <li key={o.id}>
                      <Card className="p-4 flex flex-wrap items-center gap-4">
                        <span className="w-10 h-10 rounded-full bg-[#FBEDE6] flex items-center justify-center" aria-hidden="true">
                          {o.kind === 'driver' ? '🛵' : '🛍'}
                        </span>
                        <div className="flex-1 min-w-[200px]">
                          <p className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
                            {o.id} {o.customer}
                            {o.shelf && <span className="text-[10px] font-bold rounded bg-[#F1E2D8] px-1.5 py-0.5">{o.shelf}</span>}
                            {o.kind === 'driver' && (
                              <span className="text-[10px] font-bold rounded bg-[#8C1D18] text-white px-1.5 py-0.5">Driver Dispatch</span>
                            )}
                          </p>
                          <p className="text-xs text-[#5C4740]">{o.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}</p>
                          <p className="text-[10px] text-[#8A6F66]">
                            Code: {o.token.slice(0, 3)} - ••• •{' '}
                            <span className="text-[#1F6B3A] font-bold">
                              {o.paidVia} Paid ({formatETB(o.totalETB)})
                            </span>
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1.5">
                          <span
                            className={`text-[10px] font-bold rounded-full px-2 py-0.5 ${
                              late ? 'bg-[#FDECEA] text-[#B42318]' : 'bg-[#FDF3D8] text-[#9A6B00]'
                            }`}
                          >
                            {late ? '⚠' : '⏱'} Ready {o.readyMins}m ago
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setMatchedId(o.id);
                              setCode('');
                              setError(null);
                              showToast(`Selected ${o.id}. Ask the customer for their code to confirm.`);
                            }}
                            className="rounded-full bg-[#FBEDE6] px-3 py-1.5 text-xs font-bold hover:bg-[#F6E0D5]"
                          >
                            Select Order
                          </button>
                        </div>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <div className="rounded-2xl bg-[#FBEDE6] border border-[#F1D6C9] p-4 text-xs">
            <p className="font-extrabold">🛡 Dispatch Compliance</p>
            <p className="mt-1 text-[#5C4740]">
              Do not hand over any order without matching the 6-digit customer SMS token or scanning the driver app QR. Unpaid tickets
              cannot be bypassed by station staff.
            </p>
          </div>
        </div>
      </div>

      <Toast message={toast} />
    </StaffShell>
  );
}

function Stat({ value, label, tone }: { value: number; label: string; tone: 'gold' | 'neutral' | 'green' }) {
  const icon = tone === 'gold' ? 'bg-[#FDF3D8] text-[#9A6B00]' : tone === 'green' ? 'bg-[#1F6B3A] text-white' : 'bg-[#F1E2D8] text-[#5C4740]';
  return (
    <div className="flex items-center gap-2.5 rounded-2xl bg-white border border-[#F3E3DA] px-3.5 py-2">
      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${icon}`} aria-hidden="true">
        {tone === 'gold' ? '🛍' : tone === 'green' ? '✓' : '🍳'}
      </span>
      <span>
        <span className="block text-xl font-black leading-none tabular-nums">{String(value).padStart(2, '0')}</span>
        <span className="block text-[10px] text-[#8A6F66]">{label}</span>
      </span>
    </div>
  );
}

function KeypadButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-12 rounded-xl bg-[#FBEDE6] text-lg font-black hover:bg-[#F6E0D5] active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C1D18]"
    >
      {children}
    </button>
  );
}

export default PickupHandoffView;
