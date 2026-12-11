"use client";
import Link from "next/link";
import { useI18n } from "@/hooks/use-i18n";
import { APP_VERSION } from "@/lib/utils";
import { InstallButton } from "./InstallButton";
import { LogoMark } from "./Logo";

export function Footer() {
  const { d, f } = useI18n();
  return (
    <footer className="mt-16 border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <LogoMark className="size-6" />
          <span>{d.home.badge}</span>
        </div>
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-2" aria-label="Footer">
          <Link className="hover:text-foreground" href="/about/">{d.nav.about}</Link>
          <Link className="hover:text-foreground" href="/privacy/">{d.nav.privacy}</Link>
          <Link className="hover:text-foreground" href="/flags/">{d.nav.flags}</Link>
          <Link className="hover:text-foreground" href="/settings/">{d.nav.settings}</Link>
          <span className="tabular text-xs">{f(d.about.version, { v: APP_VERSION })}</span>
          <InstallButton />
        </nav>
      </div>
    </footer>
  );
}
