export type NotificationKind =
  | 'inventory_aged_10'
  | 'inventory_aged_30'
  | 'inventory_aged_90'
  | 'price_delta'
  | 'approval_pending_3d'
  | 'review_pending_3d';

export type NotificationSeverity = 'info' | 'warn' | 'err';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  severity: NotificationSeverity;
  title: string;
  message: string;
  carId?: string;
  carName?: string;
  createdAt: string;
  read: boolean;
}
