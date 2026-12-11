"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { NAV_ITEMS } from "./nav-items";

function isActive(pathname: string, href: string) {
  const p = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return href === "/" ? p === "/" : p.startsWith(href);
}

/** Desktop navigation (inline links). */
export function Navigation({ className }: { className?: string }) {
  const { d } = useI18n();
  const pathname = usePathname();
  const items = NAV_ITEMS.filter((i) => ["play", "modes", "learn", "flags", "achievements"].includes(i.key));
  return (
    <nav aria-label={d.nav.mainNav} className={cn("items-center gap-0.5", className)}>
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
              active ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {d.nav[item.key]}
          </Link>
        );
      })}
    </nav>
  );
}

/** Mobile navigation in a side sheet. */
export function MobileNavigation() {
  const { d } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={d.nav.menu} className="lg:hidden">
          <Menu />
        </Button>
      </DialogTrigger>
      <DialogContent side="right" closeLabel={d.nav.close} aria-describedby={undefined}>
        <DialogTitle className="sr-only">{d.nav.menu}</DialogTitle>
        <Logo />
        <nav aria-label={d.nav.mainNav} className="mt-2 flex flex-col gap-1">
          {[...NAV_ITEMS, { href: "/about/", key: "about" as const, icon: null }, { href: "/privacy/", key: "privacy" as const, icon: null }].map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                  active ? "bg-secondary text-secondary-foreground" : "text-foreground hover:bg-muted",
                )}
              >
                {Icon ? <Icon className="size-4 text-muted-foreground" /> : <span className="size-4" />}
                {d.nav[item.key]}
              </Link>
            );
          })}
        </nav>
        <div className="mt-3 flex items-center justify-between rounded-xl border px-3 py-1.5 sm:hidden">
          <span className="text-sm font-semibold">{d.header.theme}</span>
          <ThemeSwitcher />
        </div>
      </DialogContent>
    </Dialog>
  );
}
