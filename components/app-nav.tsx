"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, PlusCircle, GitCompareArrows, Share2, CreditCard } from "lucide-react";

const ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/check-in/new", label: "New check-in", icon: PlusCircle },
  { href: "/compare", label: "Compare", icon: GitCompareArrows },
  { href: "/progress-card", label: "Share", icon: Share2 },
  { href: "/settings/billing", label: "Billing", icon: CreditCard },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1 text-sm">
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-1.5 rounded-md px-3 py-2 transition-colors ${
              active
                ? "bg-accent/10 text-accent"
                : "text-foreground/60 hover:text-foreground"
            }`}
          >
            <Icon size={15} strokeWidth={2} />
            <span className="hidden sm:inline">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
