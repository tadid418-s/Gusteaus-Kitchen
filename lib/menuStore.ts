/**
 * menuStore.ts
 *
 * Module-level singleton store for the live menu catalogue.
 * Admin writes here; POS pages read from here.
 * Uses useSyncExternalStore so React re-renders all consumers on every change.
 */

import { useSyncExternalStore } from 'react';
import { MENU_DATABASE } from '../data/mock-data';
import { MenuItem } from '../types/pos';

// ─── Extended admin fields ────────────────────────────────────────────────────

export interface PriceHistoryEntry {
  price: number;
  date: string;
}

export type ItemStatus = 'published' | 'draft' | 'archived';

export type DietaryTag =
  | 'spicy'
  | 'vegetarian'
  | 'vegan'
  | 'gluten-free'
  | 'popular'
  | 'new'
  | 'contains-nuts';

export interface AdminItem extends MenuItem {
  available: boolean;
  status: ItemStatus;
  soldOut: boolean;
  discountedPrice?: number;
  priceHistory: PriceHistoryEntry[];
  description: string;
  prepTimeMinutes: number;
  availableQty?: number;
  ingredients: string[];
  tags: DietaryTag[];
  sizes: { label: string; price: number }[];
  sortOrder: number;
}

// ─── Seed ─────────────────────────────────────────────────────────────────────

function seed(m: MenuItem, idx: number): AdminItem {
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

// ─── Store internals ──────────────────────────────────────────────────────────

type Listener = () => void;

let _items: AdminItem[] = MENU_DATABASE.map(seed);
const _listeners = new Set<Listener>();

function notify() {
  _listeners.forEach((l) => l());
}

// ─── Public API ───────────────────────────────────────────────────────────────

export const menuStore = {
  /** Subscribe for useSyncExternalStore */
  subscribe(listener: Listener) {
    _listeners.add(listener);
    return () => _listeners.delete(listener);
  },

  /** Snapshot for useSyncExternalStore */
  getSnapshot(): AdminItem[] {
    return _items;
  },

  /** Same snapshot for SSR */
  getServerSnapshot(): AdminItem[] {
    return _items;
  },

  setItems(items: AdminItem[]) {
    _items = items;
    notify();
  },

  updateItem(id: string, patch: Partial<AdminItem>) {
    _items = _items.map((i) => (i.id === id ? { ...i, ...patch } : i));
    notify();
  },

  addItem(item: AdminItem) {
    _items = [..._items, item];
    notify();
  },

  deleteItem(id: string) {
    _items = _items.filter((i) => i.id !== id);
    notify();
  },
};

// ─── Hook — returns the full AdminItem list (for admin) ───────────────────────

export function useAdminMenu(): [AdminItem[], typeof menuStore] {
  const items = useSyncExternalStore(
    menuStore.subscribe,
    menuStore.getSnapshot,
    menuStore.getServerSnapshot
  );
  return [items, menuStore];
}

/**
 * Hook — returns only published + available + not-soldOut items as plain MenuItem[].
 * This is what the POS kitchen menu should display.
 */
export function useLiveMenu(): MenuItem[] {
  const items = useSyncExternalStore(
    menuStore.subscribe,
    menuStore.getSnapshot,
    menuStore.getServerSnapshot
  );
  return items
    .filter((i) => i.status === 'published' && i.available && !i.soldOut)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((i): MenuItem => ({
      id: i.id,
      name: i.name,
      category: i.category,
      subcategory: i.subcategory,
      // use discounted price if set, otherwise base price
      price: i.discountedPrice != null ? i.discountedPrice : i.price,
      imageUrl: i.imageUrl,
      popular: i.tags.includes('popular'),
      availableModifiers: i.availableModifiers,
    }));
}
