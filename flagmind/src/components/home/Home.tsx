"use client";
import Link from "next/link";
import { BookOpen, Globe2, Infinity as InfinityIcon, Languages, ShieldCheck, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";

export function HomeIntro() {
  const { d } = useI18n();
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3">
      <p className="text-sm">
        <span className="font-semibold text-primary">{d.home.badge}</span>
        <span className="hidden text-muted-foreground md:inline"> — {d.home.subtitle}</span>
      </p>
      <Button asChild size="sm" variant="secondary">
        <Link href="/modes/">{d.home.modes}</Link>
      </Button>
    </div>
  );
}

export function HomeFeatures() {
  const { d } = useI18n();
  const features = [
    { icon: InfinityIcon, ...d.home.features.unlimited },
    { icon: ShieldCheck, ...d.home.features.safe },
    { icon: WifiOff, ...d.home.features.offline },
    { icon: Languages, ...d.home.features.languages },
    { icon: Globe2, ...d.home.features.countries },
    { icon: BookOpen, ...d.home.features.learn },
  ];
  return (
    <section className="mt-16" aria-labelledby="features-title">
      <div className="max-w-2xl">
        <h2 id="features-title" className="font-display text-2xl font-extrabold sm:text-3xl">{d.home.title}</h2>
        <p className="mt-2 text-muted-foreground">{d.home.subtitle}</p>
      </div>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, desc }) => (
          <li key={title} className="rounded-2xl border bg-card p-5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display font-bold">{title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{desc}</p>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href="/play/">{d.home.start}</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/learn/">{d.nav.learn}</Link>
        </Button>
      </div>
    </section>
  );
}
