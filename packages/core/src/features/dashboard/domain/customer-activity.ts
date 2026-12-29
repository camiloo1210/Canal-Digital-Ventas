export const CUSTOMER_ACTIVITY_GROUPS = ['top', 'followUp', 'lapsed'] as const;
export const CUSTOMER_FOLLOW_UP_DAYS = 30;
export const CUSTOMER_LAPSED_DAYS = 60;
export const CUSTOMER_ACTIVITY_PAGE_SIZE = 5;

export type CustomerActivityGroup = (typeof CUSTOMER_ACTIVITY_GROUPS)[number];

export interface CustomerActivitySelection {
  readonly group?: CustomerActivityGroup;
  readonly page: number;
}

export interface CustomerActivityRow {
  readonly name: string;
  readonly lastOrderId: string;
  readonly lastPurchaseDate: string;
  readonly daysSincePurchase: number;
  readonly periodOrders: number;
  readonly rank: number;
}

export interface CustomerActivityPage {
  readonly total: number;
  readonly page: number;
  readonly firstCustomerName: string;
  readonly maxOrders: number;
  readonly rows: readonly CustomerActivityRow[];
}

export interface CustomerActivity {
  readonly asOf: string;
  readonly pageSize: number;
  readonly followUpDays: number;
  readonly lapsedDays: number;
  readonly groups: Readonly<Partial<Record<CustomerActivityGroup, CustomerActivityPage>>>;
}
