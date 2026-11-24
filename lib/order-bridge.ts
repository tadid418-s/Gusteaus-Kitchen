'use client';

import { OrderTicket } from '../types/pos';
import { CustomerOrder } from '../types/customer';

/**
 * Hands orders placed on the customer sites (table QR menu, online takeaway)
 * to the staff dashboard. There is no backend yet, so orders travel through
 * localStorage, which also fires a `storage` event in other open tabs.
 * Swap these two functions for an API call / websocket when a server exists.
 */
const INBOX_KEY = 'gusteaus_kitchen_inbox';
const ETB_PER_USD = 25; // the staff POS still prices in USD (see data/customer-menu.ts)

function readInbox(): OrderTicket[] {
  try {
    return JSON.parse(localStorage.getItem(INBOX_KEY) || '[]') as OrderTicket[];
  } catch {
    return [];
  }
}

/** Convert a guest order into a kitchen ticket and drop it in the inbox. */
export function sendCustomerOrderToKitchen(order: CustomerOrder) {
  const tableDigits = order.tableNumber?.match(/\d+/)?.[0];
  const ticket: OrderTicket = {
    id: order.id,
    orderNumber: order.orderNumber,
    type: order.type,
    tableNumber: order.tableNumber,
    tableId: tableDigits ? `t${parseInt(tableDigits, 10)}` : undefined,
    placedAt: order.placedAt,
    status: 'new',
    isNewArrival: true,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    orderedBy: order.orderedBy ?? (order.type === 'takeaway' ? 'customer-online' : 'customer-qr'),
    customerName: order.customerName,
    notes: order.notes,
    items: order.items.map((i) => ({
      id: i.cartItemId,
      name: i.name,
      quantity: i.quantity,
      price: Math.round((i.unitPriceETB / ETB_PER_USD) * 100) / 100,
      imageUrl: i.imageUrl,
      category: i.category,
      modifiers: i.selectedModifiers,
      specialRequest: i.specialRequest,
    })),
  };
  try {
    const inbox = readInbox().filter((t) => t.id !== ticket.id);
    localStorage.setItem(INBOX_KEY, JSON.stringify([ticket, ...inbox].slice(0, 50)));
  } catch {}
}

/**
 * Calls `onOrder` for every guest order not yet seen by this dashboard:
 * once for anything already waiting, then live as new ones arrive.
 * Returns an unsubscribe function.
 */
export function subscribeToCustomerOrders(onOrder: (ticket: OrderTicket) => void): () => void {
  const seen = new Set<string>();
  const drain = () => {
    for (const t of readInbox().reverse()) {
      if (seen.has(t.id)) continue;
      seen.add(t.id);
      onOrder(t);
    }
  };
  const first = setTimeout(drain, 0);
  const onStorage = (e: StorageEvent) => {
    if (e.key === INBOX_KEY) drain();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    clearTimeout(first);
    window.removeEventListener('storage', onStorage);
  };
}
