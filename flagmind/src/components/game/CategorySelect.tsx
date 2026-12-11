"use client";
import { ChevronDown, Globe2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useI18n } from "@/hooks/use-i18n";
import { countriesInCategory } from "@/lib/countries";
import { CATEGORIES, type CategoryId } from "@/lib/types";

export function CategorySelect({ value, onChange }: { value: CategoryId; onChange: (c: CategoryId) => void }) {
  const { d } = useI18n();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 gap-1.5" data-testid="category-select" aria-label={`${d.categories.label}: ${d.categories[value]}`}>
          <Globe2 className="text-primary" /> {d.categories[value]} <ChevronDown className="opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>{d.categories.label}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={value} onValueChange={(v) => onChange(v as CategoryId)}>
          {CATEGORIES.map((c) => (
            <DropdownMenuRadioItem key={c} value={c} data-testid={`category-${c}`}>
              <span className="flex-1">{d.categories[c]}</span>
              <span className="tabular text-xs text-muted-foreground">{countriesInCategory(c).length}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
