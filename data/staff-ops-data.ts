// Mock data for the staff operations screens (Manager Dashboard,
// Menu & Price Catalog, Pickup Handoff). Values mirror the Figma designs.

export type FloorTableStatus = 'available' | 'eating' | 'bill' | 'ready' | 'reserved' | 'prep';

export interface FloorTable {
  id: string;
  label: string;
  zone: 'main' | 'terrace' | 'vip';
  status: FloorTableStatus;
  detail: string;
  amountETB?: number;
  server?: string;
  seats: number;
  seatedMins?: number;
  ticket?: { qty: number; name: string; nameAm?: string; priceETB: number }[];
  alert?: string;
  /** Who placed the current order: the waiter, or the guest via the table QR menu. */
  orderedBy?: 'waiter' | 'customer-qr';
}

export const FLOOR_ZONES: { id: FloorTable['zone']; name: string; nameAm: string; range: string }[] = [
  { id: 'main', name: 'Main Dining Hall', nameAm: 'ዋና አዳራሽ', range: 'Tables T01 - T10' },
  { id: 'terrace', name: 'Terrace Patio', nameAm: 'በረንዳ', range: 'Tables T11 - T16' },
  { id: 'vip', name: 'VIP Window Enclosure', nameAm: 'ቪአይፒ', range: 'Tables T17 - T20' },
];

export const FLOOR_TABLES: FloorTable[] = [
  { id: 'T-01', label: 'T-01', zone: 'main', status: 'available', detail: '4 Seats • Sanitized', seats: 4 },
  { id: 'T-02', label: 'T-02', zone: 'main', status: 'eating', detail: 'Eating (28m)', amountETB: 640, server: 'Selam', seats: 4, seatedMins: 28, orderedBy: 'customer-qr' },
  { id: 'T-03', label: 'T-03', zone: 'main', status: 'available', detail: '2 Seats • Ready', seats: 2 },
  { id: 'T-04', label: 'T-04', zone: 'main', status: 'prep', detail: 'Prep (12m)', amountETB: 480, server: 'Fasil', seats: 4, seatedMins: 12 },
  { id: 'T-05', label: 'T-05', zone: 'main', status: 'available', detail: '4 Seats • Ready', seats: 4 },
  { id: 'T-06', label: 'T-06', zone: 'main', status: 'eating', detail: 'Eating (35m)', amountETB: 1120, server: 'Selam', seats: 6, seatedMins: 35 },
  {
    id: 'T-07',
    label: 'T-07',
    zone: 'main',
    status: 'ready',
    detail: 'Food Up / Ready',
    amountETB: 1250,
    server: 'Yohannes',
    seats: 4,
    seatedMins: 24,
    orderedBy: 'customer-qr',
    ticket: [
      { qty: 2, name: 'Crispy Berbere Fried Chicken', nameAm: 'የበርበሬ ዶሮ', priceETB: 840 },
      { qty: 1, name: 'Doro Wat Agelgil w/ Ayib & Gomen', priceETB: 310 },
      { qty: 2, name: 'Fresh Lemon Ginger Juice', priceETB: 100 },
    ],
    alert: 'Customer requested physical bill 890 ETB via Telebirr QR 6 mins ago. Server Yohannes paged.',
  },
  { id: 'T-08', label: 'T-08', zone: 'main', status: 'available', detail: '6 Seats • Ready', seats: 6 },
  { id: 'T-09', label: 'T-09', zone: 'main', status: 'bill', detail: 'Bill Printed', amountETB: 890, server: 'Yohannes', seats: 4, seatedMins: 52 },
  { id: 'T-10', label: 'T-10', zone: 'main', status: 'eating', detail: 'Eating (19m)', amountETB: 780, server: 'Meron', seats: 4, seatedMins: 19 },
  { id: 'T-11', label: 'T-11', zone: 'terrace', status: 'eating', detail: 'Eating', amountETB: 1400, server: 'Fasil', seats: 4, seatedMins: 31 },
  { id: 'T-12', label: 'T-12', zone: 'terrace', status: 'eating', detail: 'Eating', amountETB: 920, server: 'Selam', seats: 2, seatedMins: 22, orderedBy: 'customer-qr' },
  { id: 'T-13', label: 'T-13', zone: 'terrace', status: 'reserved', detail: 'Reserved • 14:00 PM', seats: 4 },
  { id: 'T-14', label: 'T-14', zone: 'terrace', status: 'eating', detail: 'Eating', amountETB: 540, server: 'Meron', seats: 2, seatedMins: 14 },
  { id: 'T-15', label: 'T-15', zone: 'terrace', status: 'bill', detail: 'Bill Due', amountETB: 1610, server: 'Selam', seats: 6, seatedMins: 48 },
  { id: 'T-16', label: 'T-16', zone: 'terrace', status: 'eating', detail: 'Eating', amountETB: 350, server: 'Fasil', seats: 2, seatedMins: 9 },
  { id: 'T-17', label: 'T-17 VIP', zone: 'vip', status: 'eating', detail: 'Occupied', amountETB: 2850, server: 'Agelgil Combo', seats: 8, seatedMins: 40 },
  { id: 'T-18', label: 'T-18 VIP', zone: 'vip', status: 'eating', detail: 'Occupied', amountETB: 3400, server: 'Doro Feast', seats: 8, seatedMins: 33 },
  { id: 'T-19', label: 'T-19 VIP', zone: 'vip', status: 'reserved', detail: 'Reserved • Embassy Party (14:30)', seats: 10 },
  { id: 'T-20', label: 'T-20 VIP', zone: 'vip', status: 'eating', detail: 'Occupied', amountETB: 1980, server: 'Wings Feast', seats: 6, seatedMins: 27 },
];

export const TOP_DISHES = [
  { rank: 1, name: 'Crispy Berbere Fried Chicken', orders: 46, revenueETB: 19320, pct: 100 },
  { rank: 2, name: 'Traditional Doro Wat Agelgil', orders: 38, revenueETB: 11780, pct: 82 },
  { rank: 3, name: 'Awaze Glazed Wings (12 pcs)', orders: 24, revenueETB: 7680, pct: 52 },
];

export const STAFF_PERFORMANCE = [
  { initials: 'YG', name: 'Yohannes G.', tables: 'Tables: 07, 09 • 19 Orders Taken', avgPickupMin: 2.4, tone: 'maroon' as const },
  { initials: 'SB', name: 'Selamawit B.', tables: 'Tables: 02, 06, 11 • 23 Orders', avgPickupMin: 3.1, tone: 'gold' as const },
  { initials: 'FD', name: 'Fasil D.', tables: 'Tables: 04, 14 • 14 Orders', avgPickupMin: 4.8, tone: 'neutral' as const },
];

export type PaymentMethodLabel = 'Telebirr QR' | 'Cash Register' | 'CBE Birr';

export const PAYMENT_LOG: {
  ticket: string;
  where: string;
  time: string;
  method: PaymentMethodLabel;
  orderedBy: 'Waiter' | 'Customer (QR)' | 'Customer (Online)';
  summary: string;
  totalETB: number;
  status: 'Paid' | 'Pending';
}[] = [
  { ticket: '#BGS-114', where: 'T-06', time: '13:41 PM', method: 'Telebirr QR', orderedBy: 'Customer (QR)', summary: '2x Berbere Crispy, 1x Ayib', totalETB: 1120, status: 'Paid' },
  { ticket: '#BGS-113', where: 'Pickup #18', time: '13:38 PM', method: 'Cash Register', orderedBy: 'Customer (Online)', summary: '1x Whole Roast Feast, 4x Sodas', totalETB: 2340, status: 'Paid' },
  { ticket: '#BGS-112', where: 'T-15', time: '13:36 PM', method: 'CBE Birr', orderedBy: 'Waiter', summary: '3x Doro Wat, 3x Injera Ext.', totalETB: 1610, status: 'Pending' },
  { ticket: '#BGS-111', where: 'T-11', time: '13:32 PM', method: 'Telebirr QR', orderedBy: 'Waiter', summary: '2x Agelgil Combo, Awaze Glaze', totalETB: 1400, status: 'Paid' },
];

// Hourly sales curve (11:00 -> 16:00), today vs yesterday, in ETB.
export const SALES_CURVE = {
  labels: ['11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM'],
  today: [2100, 4300, 7600, 8900, 4200, 2600],
  yesterday: [1800, 3600, 6200, 7000, 4600, 2400],
};

// ---------------------------------------------------------------------------
// Menu & Price Catalog
// ---------------------------------------------------------------------------

export type CatalogCategory = 'Flame Spit Suarma' | 'Fried Chicken' | 'Traditional Doro Wat' | 'Refreshers & Drinks' | 'Dips & Addons';

export interface CatalogItem {
  id: string;
  name: string;
  nameAm: string;
  description: string;
  category: CatalogCategory;
  station: string;
  priceETB: number;
  cogsETB: number;
  live: boolean;
  badge?: { label: string; tone: 'green' | 'gold' | 'neutral' };
  imageUrl?: string;
  lunchSpecial?: boolean;
}

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  'Flame Spit Suarma',
  'Fried Chicken',
  'Traditional Doro Wat',
  'Refreshers & Drinks',
  'Dips & Addons',
];

export const CATALOG_ITEMS: CatalogItem[] = [
  {
    id: 'c1',
    name: 'Flame-Roasted Chicken Suarma',
    nameAm: 'የተጠበሰ የዶሮ ሻዋርማ',
    description: 'Awaze spice, garlic toum, pickles',
    category: 'Flame Spit Suarma',
    station: 'Spit #01',
    priceETB: 380,
    cogsETB: 165,
    live: true,
    badge: { label: 'In Stock (42 left)', tone: 'green' },
    imageUrl: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=400&q=80',
    lunchSpecial: true,
  },
  {
    id: 'c2',
    name: 'Crispy Berbere Half-Chicken',
    nameAm: 'ግማሽ የበርበሬ ዶሮ',
    description: 'Triple dredged, double fry, lime dip',
    category: 'Fried Chicken',
    station: 'Fryer #02',
    priceETB: 480,
    cogsETB: 210,
    live: true,
    badge: { label: 'Lunch Special', tone: 'gold' },
    imageUrl: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'c3',
    name: 'Traditional Doro Wat Agelgil',
    nameAm: 'ባህላዊ ዶሮ ወጥ',
    description: 'Slow-cooked organic cock, 2 boiled eggs',
    category: 'Traditional Doro Wat',
    station: 'Clay Pot #01',
    priceETB: 650,
    cogsETB: 275,
    live: true,
    badge: { label: 'Signature', tone: 'green' },
    imageUrl: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'c4',
    name: 'Grand Chicken Suarma Platter',
    nameAm: 'ትልቅ የሻዋርማ ሳህን',
    description: 'Includes double pita, 2 sauces, seasoned fries',
    category: 'Flame Spit Suarma',
    station: 'Spit #01',
    priceETB: 540,
    cogsETB: 235,
    live: true,
    badge: { label: 'Sharing Plate', tone: 'gold' },
    imageUrl: 'https://images.unsplash.com/photo-1561651823-34feb02250e4?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'c5',
    name: 'Ambo Sparkling Mineral Water',
    nameAm: 'አምቦ ውሃ',
    description: 'Naturally carbonated mineral spring water',
    category: 'Refreshers & Drinks',
    station: 'Beverage Bar',
    priceETB: 60,
    cogsETB: 28,
    live: true,
    badge: { label: 'In Stock', tone: 'green' },
  },
  {
    id: 'c6',
    name: 'Awaze Garlic Toum Dip',
    nameAm: 'የአዋዜ ነጭ ሽንኩርት ድልህ',
    description: 'Whipped garlic emulsion folded with awaze',
    category: 'Dips & Addons',
    station: 'Cold Line',
    priceETB: 40,
    cogsETB: 12,
    live: false,
    badge: { label: 'Low Stock', tone: 'neutral' },
  },
];

export const PRICE_AUDIT_LOG = [
  {
    initials: 'KH',
    who: 'Kidist Haile (Shift Manager)',
    action: 'Adjusted',
    dish: 'Traditional Doro Wat Agelgil',
    from: 620,
    to: 650,
    when: 'Today, 10:45 AM',
    sync: 'Synced to Flamingo Station',
  },
  {
    initials: 'BT',
    who: 'Bereket Tadesse (HQ Operations)',
    action: 'Batch updated',
    dish: 'Flame-Roasted Chicken Suarma',
    from: 350,
    to: 380,
    when: 'Yesterday, 4:15 PM',
    sync: 'All Branches (Ayat, Lebu, Flamingo)',
  },
];

// ---------------------------------------------------------------------------
// Pickup Handoff
// ---------------------------------------------------------------------------

export interface PickupOrder {
  id: string;
  token: string; // 6 digits, no dash
  customer: string;
  kind: 'pickup' | 'driver';
  shelf?: string;
  items: { qty: number; name: string; imageUrl?: string }[];
  totalETB: number;
  paidVia: string;
  paymentRef: string;
  readyMins: number;
  packedAt: string;
}

export const PICKUP_QUEUE: PickupOrder[] = [
  {
    id: '#BGS-7048',
    token: '492815',
    customer: 'Selamawit T.',
    kind: 'pickup',
    shelf: 'Holding Shelf B-02',
    items: [
      { qty: 1, name: 'Crispy Half', imageUrl: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=200&q=80' },
      { qty: 1, name: 'Doro Wat', imageUrl: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=200&q=80' },
      { qty: 2, name: 'Ambo Water' },
    ],
    totalETB: 1250,
    paidVia: 'Telebirr',
    paymentRef: '#TB-88412',
    readyMins: 3,
    packedAt: 'Packaged 3 mins ago • Insulated Warm',
  },
  {
    id: '#BGS-7050',
    token: '618204',
    customer: 'Yared M.',
    kind: 'pickup',
    shelf: 'Shelf A-04',
    items: [{ qty: 1, name: 'Whole Roasted Chicken' }],
    totalETB: 1850,
    paidVia: 'Telebirr',
    paymentRef: '#TB-88430',
    readyMins: 4,
    packedAt: 'Packaged 4 mins ago • Insulated Warm',
  },
  {
    id: '#BGS-7052',
    token: '339112',
    customer: 'Deliver Addis (Amanuel K.)',
    kind: 'driver',
    items: [
      { qty: 2, name: 'Spicy Wings' },
      { qty: 1, name: 'Ayib Cottage Cheese' },
      { qty: 1, name: 'Awaze Dip' },
    ],
    totalETB: 890,
    paidVia: 'CBE Birr',
    paymentRef: '#CBE-55102',
    readyMins: 9,
    packedAt: 'Packaged 9 mins ago • Driver bag sealed',
  },
];

export function formatETB(amount: number): string {
  return `${amount.toLocaleString('en-US')} ETB`;
}
