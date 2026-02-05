"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/my", label: "个人中心" },
  { href: "/my/dish", label: "我的菜品" },
  { href: "/my/billing", label: "账单 & 积分" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-[200px] flex-col border-r md:flex p-6">
      <nav className="grid gap-2 text-sm font-medium">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors",
              pathname === link.href ? "bg-accent text-accent-foreground" : ""
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
