"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BatteryCharging } from "lucide-react";

export function AppNav() {
  const pathname = usePathname();

  const items = [
    { label: "Dashboard", href: "/" },
    { label: "Find Station", href: "/find-station" },
    { label: "Bookings", href: "/bookings" },
    { label: "Wallet", href: "/wallet" },
    { label: "Rewards", href: "/rewards" },
    { label: "Profile", href: "/profile" },
  ];

  return (
    <nav className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between">
      {/* Brand */}
      <Link
        href="/"
        className="flex items-center gap-2"
        aria-label="EV Dashboard Home"
      >
        <BatteryCharging className="h-5 w-5 text-primary" aria-hidden="true" />
        <span className=" text-primary font-bold">EV</span>
      </Link>

      {/* Menu */}
      <ul className="flex items-center gap-2">
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default AppNav;
