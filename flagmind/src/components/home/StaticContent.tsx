"use client";
import Link from "next/link";
import { Compass, Scale, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/layout/Logo";
import { useI18n } from "@/hooks/use-i18n";
import { APP_VERSION } from "@/lib/utils";

export function AboutContent() {
  const { d, f } = useI18n();
  return (
    <article className="mx-auto max-w-3xl">
      <LogoMark className="size-14" />
      <h1 className="mt-5 font-display text-3xl font-extrabold sm:text-4xl">{d.about.title}</h1>
      <div className="mt-4 grid gap-4 text-base leading-relaxed text-muted-foreground">
        <p>{d.about.p1}</p>
        <p>{d.about.p2}</p>
        <p>{d.about.p3}</p>
      </div>
      <section className="mt-8 rounded-2xl border bg-card p-5">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold">
          <Scale className="size-5 text-primary" /> {d.about.licensesTitle}
        </h2>
        <ul className="mt-3 grid list-disc gap-2 pl-5 text-sm leading-relaxed">
          {d.about.licenses.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted-foreground">{f(d.about.version, { v: APP_VERSION })}</p>
      </section>
    </article>
  );
}

export function PrivacyContent() {
  const { d } = useI18n();
  return (
    <article className="mx-auto max-w-3xl">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-success/12 text-success">
        <ShieldCheck className="size-6" />
      </span>
      <h1 className="mt-5 font-display text-3xl font-extrabold sm:text-4xl">{d.privacy.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{d.privacy.updated}</p>
      <div className="mt-6 grid gap-4">
        {d.privacy.sections.map((s) => (
          <section key={s.h} className="rounded-2xl border bg-card p-5">
            <h2 className="font-display text-lg font-bold">{s.h}</h2>
            <p className="mt-1.5 leading-relaxed text-muted-foreground">{s.p}</p>
          </section>
        ))}
      </div>
    </article>
  );
}

export function NotFoundContent() {
  const { d } = useI18n();
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <Compass className="mx-auto size-12 text-primary" />
      <h1 className="mt-4 font-display text-3xl font-extrabold">{d.common.notFoundTitle}</h1>
      <p className="mt-2 text-muted-foreground">{d.common.notFoundText}</p>
      <Button asChild className="mt-6">
        <Link href="/">{d.common.goHome}</Link>
      </Button>
    </div>
  );
}
