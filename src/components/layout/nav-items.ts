import { LayoutDashboard, Layers, Users, Wallet, Settings } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: Layers },
  { href: "/admin/members", label: "Members", icon: Users },
  { href: "/admin/payments", label: "Payments", icon: Wallet },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];
