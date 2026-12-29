export const STUCK_ORDER_HOURS = 48;

export const OPEN_ORDER_STATUSES = [
  'confirmed',
  'pending_payment',
  'paid',
  'processing',
  'shipped',
] as const;

export const SELLER_ACTION_ORDER_STATUSES = ['paid', 'processing'] as const;
