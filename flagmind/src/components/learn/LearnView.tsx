"use client";
import { BookOpen, Layers, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CategorySelect } from "@/components/game/CategorySelect";
import { HydratedOnly } from "@/components/layout/HydratedOnly";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/hooks/use-i18n";
import { countriesInCategory } from "@/lib/countries";
import { reviewIds } from "@/lib/game/progress";
import { progressSnapshot, useProgress } from "@/lib/store/progress";
import type { CategoryId } from "@/lib/types";
import { Browse } from "./Browse";
import { Flashcards } from "./Flashcards";

type Tab = "flashcards" | "browse" | "review";

export function LearnView() {
  const { d } = useI18n();
  const [tab, setTab] = useState<Tab>("flashcards");
  const [category, setCategory] = useState<CategoryId>("world");

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t === "review" || t === "browse" || t === "flashcards") setTab(t);
  }, []);

  const ids = useMemo(() => countriesInCategory(category).map((c) => c.id), [category]);
  useProgress((s) => s.countries);
  const review = reviewIds(progressSnapshot());
  // Keep the review deck stable while the user works through it.
  const [reviewDeck, setReviewDeck] = useState<string[]>([]);
  useEffect(() => {
    if (tab === "review") setReviewDeck(reviewIds(progressSnapshot()));
  }, [tab]);

  return (
    <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList>
          <TabsTrigger value="flashcards" data-testid="tab-flashcards">
            <Layers /> {d.learn.flashcards}
          </TabsTrigger>
          <TabsTrigger value="browse" data-testid="tab-browse">
            <BookOpen /> {d.learn.browse}
          </TabsTrigger>
          <TabsTrigger value="review" data-testid="tab-review">
            <RotateCcw /> {d.learn.review}
            {review.length > 0 && <span className="rounded-full bg-danger px-1.5 text-[10px] font-bold text-white">{review.length}</span>}
          </TabsTrigger>
        </TabsList>
        {tab !== "review" && <CategorySelect value={category} onChange={setCategory} />}
      </div>
      <HydratedOnly>
        <TabsContent value="flashcards">
          <Flashcards ids={ids} deckKey={`cat-${category}`} />
        </TabsContent>
        <TabsContent value="browse">
          <Browse ids={ids} />
        </TabsContent>
        <TabsContent value="review">
          <Flashcards ids={reviewDeck} deckKey={`review-${reviewDeck.join(",")}`} emptyText={d.learn.reviewEmpty} />
        </TabsContent>
      </HydratedOnly>
    </Tabs>
  );
}
