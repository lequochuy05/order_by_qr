import {
  LayoutDashboard,
  Layers,
  UtensilsCrossed,
  ClipboardList,
  Table,
  Users,
  BarChart3,
  Boxes,
  Package,
  TicketIcon,
  Settings,
  ShoppingBag,
  KeyRound,
  BadgePercent,
  BellRing,
  Crown,
} from 'lucide-react';
import { QrosBrandLogo } from '@shared/ui';

const ICON_MAP = {
  dashboard: LayoutDashboard,
  takeaway: ShoppingBag,
  tables: Table,
  requests: BellRing,
  kitchen: UtensilsCrossed,
  categories: Layers,
  menu: UtensilsCrossed,
  combo: Package,
  inventory: Boxes,
  voucher: TicketIcon,
  promotions: BadgePercent,
  history: ClipboardList,
  statistics: BarChart3,
  staffs: Users,
  billing: Crown,
  settings: Settings,
  password: KeyRound,
};

export const AdminNavIcon = ({ iconKey, size = 18, className = '' }) => {
  const Icon = ICON_MAP[iconKey] || LayoutDashboard;
  return <Icon size={size} className={className} />;
};

export const QrosAdminLogo = ({ size = 44, withLimeBorder = false }) => (
  <QrosBrandLogo size={size} withLimeBorder={withLimeBorder} />
);
