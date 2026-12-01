'use client';

import React, { useState, useMemo, memo } from 'react';
import { OrderTicket, RoleMode } from '../../types/pos';
import { DishStatusPhoto } from '../ui/DishStatusPhoto';
import { Icons } from '../ui/Icons';

interface OrderCardProps {
  order: OrderTicket;
  role: RoleMode;
  isSelected?: boolean;
  featured?: boolean;
  onSelect: () => void;
  onAdvanceStage: (orderId: string) => void;
  onClaimDelivery?: (orderId: string) => void;
}

// Lightweight inline timer — avoids importing TimerBadge so we can display
// elapsed time as a plain stat value inside the stats strip.
function useElapsed(placedAt: number) {
  const [elapsed, setElapsed] = React.useState(() =>
    Math.max(0, Math.floor((Date.now() - placedAt) / 1000))
  );
  React.useEffect(() => {
    const id = setInterval(
      () => setElapsed(Math.max(0, Math.floor((Date.now() - placedAt) / 1000))),
      1000
    );
    return () => clearInterval(id);
  }, [placedAt]);
  const m = Math.floor(elapsed / 60);
  const s = elapsed % 60;
  return { minutes: m, label: `${m}m ${s.toString().padStart(2, '0')}s`, isOverdue: m >= 25, isWarm: m >= 15 };
}

const OrderCardComponent: React.FC<OrderCardProps> = ({
  order,
  role,
  isSelected,
  onSelect,
  onAdvanceStage,
  onClaimDelivery,
}) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const timer = useElapsed(order.placedAt);

  const heroItem = order.items[0];
  const totalItemCount = order.items.reduce((acc, curr) => acc + curr.quantity, 0);

  const isNew = order.status === 'new';
  const isPreparing = order.status === 'preparing';
  const isReady = order.status === 'ready';

  const { allAllergies, modifierCount } = useMemo(() => {
    const allMods = order.items.flatMap((item) => item.modifiers || []);
    return {
      allAllergies: allMods.filter((m) => m.type === 'allergy'),
      modifierCount: allMods.filter((m) => m.type !== 'allergy').length,
    };
  }, [order.items]);

  // Gradient tint per status — aqua-to-cream palette that fits the bistro theme
  const gradientClass = order.isOverdue
    ? 'from-rose-50 via-white to-[#FAF6EE]'
    : isNew
    ? 'from-sky-50 via-white to-[#FAF6EE]'
    : isPreparing
    ? 'from-amber-50 via-white to-[#FAF6EE]'
    : 'from-emerald-50 via-white to-[#FAF6EE]';

  // Top accent stripe colour
  const accentColor = order.isOverdue
    ? 'border-t-rose-400'
    : isNew
    ? 'border-t-sky-400'
    : isPreparing
    ? 'border-t-amber-400'
    : 'border-t-emerald-400';

  const handleActionClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isUpdating) return;
    setIsUpdating(true);
    if (role === 'waiter' && isReady && onClaimDelivery) {
      onClaimDelivery(order.id);
    } else {
      onAdvanceStage(order.id);
    }
    setTimeout(() => setIsUpdating(false), 300);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect();
    }
  };

  // Timer colour for the stat strip
  const timerColor = timer.isOverdue
    ? 'text-rose-600 font-bold'
    : timer.isWarm
    ? 'text-amber-700 font-semibold'
    : 'text-stone-600';

  return (
    <article
      tabIndex={0}
      role="button"
      aria-pressed={isSelected}
      aria-label={`Order ${order.orderNumber} for ${order.tableNumber || 'Takeaway'}, status ${order.status}`}
      onKeyDown={handleKeyDown}
      onClick={onSelect}
      className={`group relative flex flex-col rounded-2xl overflow-hidden cursor-pointer
        border border-stone-200/60 shadow-sm
        hover:shadow-md hover:-translate-y-0.5
        transition-all duration-200 ease-in-out
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4693A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF6EE]
        border-t-4 ${accentColor}
        ${isSelected ? 'ring-2 ring-[#B4693A] ring-offset-2 ring-offset-[#FAF6EE]' : ''}
        ${isNew ? 'animate-pulse-new' : ''}
      `}
    >
      {/* Gradient body */}
      <div className={`flex flex-col flex-1 bg-gradient-to-b ${gradientClass} px-5 pt-5 pb-4 gap-3`}>

        {/* ── TOP ROW: order number + type badge ── */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono font-bold text-stone-400 tracking-widest">
            {order.orderNumber}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide ${
              order.type === 'takeaway'
                ? 'bg-purple-100 text-purple-700 border border-purple-200/60'
                : 'bg-stone-100 text-stone-600 border border-stone-200/50'
            }`}
          >
            {order.type === 'takeaway' ? 'Takeaway' : order.tableNumber || 'Dine-in'}
          </span>
        </div>

        {/* ── CENTRED HERO PHOTO ── */}
        <div className="flex justify-center py-1">
          <div className="relative">
            <DishStatusPhoto
              imageUrl={heroItem?.imageUrl}
              name={heroItem?.name || 'Dish'}
              status={order.status}
              isOverdue={order.isOverdue}
              size="md"
            />
            {/* quantity bubble */}
            {heroItem && heroItem.quantity > 1 && (
              <span className="absolute -bottom-1 -right-1 bg-[#2B2623] text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                ×{heroItem.quantity}
              </span>
            )}
          </div>
        </div>

        {/* ── DISH NAME + OVERFLOW COUNT ── */}
        <div className="text-center space-y-0.5">
          <h4 className="text-base font-extrabold text-[#2B2623] tracking-tight leading-snug line-clamp-1">
            {heroItem?.name || 'Unknown dish'}
          </h4>
          <p className="text-xs text-stone-400 font-medium">
            {order.items.length > 1
              ? `+${order.items.length - 1} more · ${totalItemCount} items total`
              : heroItem?.category || 'Single dish'}
          </p>
        </div>

        {/* ── PILL TAGS ROW: allergy badges only (most critical info) ── */}
        {allAllergies.length > 0 && (
          <div className="flex flex-wrap justify-center gap-1.5">
            {allAllergies.map((a) => (
              <span
                key={a.id}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500 text-white shadow-sm"
              >
                <Icons.AlertTriangle />
                {a.name.toUpperCase()}
              </span>
            ))}
          </div>
        )}

        {/* ── HORIZONTAL STATS STRIP ── */}
        <div className="flex items-stretch divide-x divide-stone-200/70 bg-white/60 border border-stone-200/50 rounded-xl overflow-hidden">
          {/* Timer */}
          <div className="flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5">
            <span suppressHydrationWarning className={`text-sm font-mono tabular-nums ${timerColor}`}>
              {timer.label}
            </span>
            <span className="text-[10px] text-stone-400 font-medium uppercase tracking-wider">Time</span>
          </div>

          {/* Item count */}
          <div className="flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5">
            <span className="text-sm font-bold text-[#2B2623]">{totalItemCount}</span>
            <span className="text-[10px] text-stone-400 font-medium uppercase tracking-wider">Items</span>
          </div>

          {/* Modifier / note count */}
          <div className="flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5">
            <span className={`text-sm font-bold ${modifierCount > 0 ? 'text-[#B4693A]' : 'text-stone-400'}`}>
              {modifierCount > 0 ? modifierCount : '—'}
            </span>
            <span className="text-[10px] text-stone-400 font-medium uppercase tracking-wider">Mods</span>
          </div>
        </div>

        {/* ── ACTION BUTTON ── */}
        {role === 'chef' ? (
          isNew ? (
            <button
              type="button"
              onClick={handleActionClick}
              disabled={isUpdating}
              aria-label={`Start preparing ticket ${order.orderNumber}`}
              className="w-full h-11 rounded-xl bg-sky-500 hover:bg-sky-600 active:scale-[0.98] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4693A] focus-visible:ring-offset-1"
            >
              <Icons.ChefHat />
              <span>{isUpdating ? 'Firing…' : 'Start Preparing'}</span>
            </button>
          ) : isPreparing ? (
            <button
              type="button"
              onClick={handleActionClick}
              disabled={isUpdating}
              aria-label={`Mark ticket ${order.orderNumber} as ready`}
              className="w-full h-11 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4693A] focus-visible:ring-offset-1"
            >
              <Icons.Check />
              <span>{isUpdating ? 'Plating…' : 'Mark Ready'}</span>
            </button>
          ) : (
            <div className="w-full h-11 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-semibold text-xs flex items-center justify-center gap-2">
              <Icons.Check />
              <span>On the pass · awaiting runner</span>
            </div>
          )
        ) : isReady ? (
          <button
            type="button"
            onClick={handleActionClick}
            disabled={isUpdating}
            aria-label={`Claim delivery for order ${order.orderNumber}`}
            className="w-full h-11 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4693A] focus-visible:ring-offset-1"
          >
            <Icons.PackageCheck />
            <span>{isUpdating ? 'Claiming…' : 'Claim Delivery'}</span>
          </button>
        ) : order.paymentStatus === 'paid' ? (
          <div className="w-full h-11 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-semibold text-xs flex items-center justify-center gap-2">
            <Icons.Check />
            <span>Settled · {(order.paymentMethod || 'cash').toUpperCase()}</span>
          </div>
        ) : order.status === 'served' ? (
          <div className="w-full h-11 rounded-xl bg-rose-50 text-rose-700 border border-rose-200/60 font-semibold text-xs flex items-center justify-center gap-2">
            <Icons.CreditCard />
            <span>Tap to settle &amp; print receipt</span>
          </div>
        ) : (
          <div className="w-full h-11 rounded-xl bg-[#FAF6EE] text-stone-500 border border-stone-200/50 font-medium text-xs flex items-center justify-center gap-2">
            <Icons.Clock />
            <span>{isPreparing ? 'On the fire' : 'Queued · kitchen'}</span>
          </div>
        )}
      </div>
    </article>
  );
};

export const OrderCard = memo(OrderCardComponent);
