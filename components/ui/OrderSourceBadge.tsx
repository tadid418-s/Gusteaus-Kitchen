import React from 'react';
import { OrderSource } from '../../types/pos';

interface OrderSourceBadgeProps {
  source?: OrderSource;
  waiterName?: string;
  customerName?: string;
  size?: 'sm' | 'md';
  className?: string;
}

/** Shows who placed an order: the waiter, or the guest via table QR / online site. */
export function orderSourceLabel(source?: OrderSource, waiterName?: string, customerName?: string) {
  if (source === 'customer-qr') return `Customer via Table QR${customerName ? ` · ${customerName}` : ''}`;
  if (source === 'customer-online') return `Customer online${customerName ? ` · ${customerName}` : ''}`;
  return `Waiter${waiterName ? ` · ${waiterName}` : ''}`;
}

export const OrderSourceBadge: React.FC<OrderSourceBadgeProps> = ({
  source = 'waiter',
  waiterName,
  customerName,
  size = 'sm',
  className = '',
}) => {
  const isCustomer = source !== 'waiter';
  const tone = isCustomer
    ? 'bg-violet-50 text-violet-700 border-violet-200/70'
    : 'bg-stone-100 text-stone-600 border-stone-200/70';
  const icon = source === 'customer-qr' ? '📱' : source === 'customer-online' ? '🌐' : '🧑‍🍳';
  return (
    <span
      title={`Ordered by: ${orderSourceLabel(source, waiterName, customerName)}`}
      className={`inline-flex items-center gap-1 rounded-full border font-bold max-w-full ${tone} ${
        size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1'
      } ${className}`}
    >
      <span aria-hidden="true">{icon}</span>
      <span className="truncate">
        <span className="sr-only">Ordered by: </span>
        {orderSourceLabel(source, waiterName, customerName)}
      </span>
    </span>
  );
};
