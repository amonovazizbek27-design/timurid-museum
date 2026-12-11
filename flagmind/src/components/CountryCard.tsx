"use client";
import { CheckCircle2, Globe2, Hash, Landmark, Lightbulb, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/hooks/use-i18n";
import { identicalTo, similarTo } from "@/lib/countries";
import type { Country } from "@/lib/types";
import { asset, cn } from "@/lib/utils";

export function FlagImage({ country, className, alt }: { country: Country; className?: string; alt?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset(country.flag)}
      alt={alt ?? ""}
      loading="lazy"
      decoding="async"
      width={400}
      height={300}
      className={cn("aspect-[4/3] w-full rounded-xl bg-muted object-cover ring-1 ring-black/5 dark:ring-white/10", className)}
    />
  );
}

/** Full information about a country: flag, capital, continent, region, codes and a fact. */
export function CountryCard({ country, learned, onSelectSimilar }: { country: Country; learned?: boolean; onSelectSimilar?: (id: string) => void }) {
  const { d, locale, country: name } = useI18n();
  const similar = [...new Set([...identicalTo(country.id), ...similarTo(country.id)])];
  const otherNames = [...new Set([country.names.en, country.names.ru, country.names.uz, country.names["uz-Cyrl"]])].filter((x) => x !== country.names[locale]);
  return (
    <article className="grid gap-4" data-testid="country-card">
      <FlagImage country={country} alt={country.names[locale]} className="shadow-sm" />
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-2xl font-extrabold">{country.names[locale]}</h2>
          {learned && (
            <Badge variant="success">
              <CheckCircle2 /> {d.flags.learned}
            </Badge>
          )}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          <span className="font-semibold">{d.country.alsoKnown}:</span> {otherNames.join(" · ")}
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-2">
        {[
          { icon: Landmark, label: d.country.capital, value: country.capital[locale] },
          { icon: Globe2, label: d.country.continent, value: d.categories[country.continent] },
          { icon: MapPin, label: d.country.region, value: d.regions[country.region] },
          { icon: Hash, label: d.country.codes, value: `${country.iso2} · ${country.iso3}` },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-xl bg-muted/70 p-3">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Icon className="size-3.5" aria-hidden="true" /> {label}
            </dt>
            <dd className="mt-0.5 text-sm font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex gap-3 rounded-xl border border-dashed p-3 text-sm leading-relaxed">
        <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
        <p>{country.fact[locale]}</p>
      </div>
      {similar.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{d.country.similar}</p>
          <div className="flex flex-wrap gap-2">
            {similar.map((id) =>
              onSelectSimilar ? (
                <button key={id} type="button" onClick={() => onSelectSimilar(id)} className="rounded-full border px-3 py-1 text-sm font-medium hover:bg-muted">
                  {name(id)}
                </button>
              ) : (
                <span key={id} className="rounded-full border px-3 py-1 text-sm font-medium">{name(id)}</span>
              ),
            )}
          </div>
        </div>
      )}
    </article>
  );
}
