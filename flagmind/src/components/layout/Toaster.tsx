"use client";
import { AnimatePresence, motion } from "motion/react";
import { Award, CheckCircle2, Info } from "lucide-react";
import { useEffect } from "react";
import { create } from "zustand";
import { useI18n } from "@/hooks/use-i18n";
import { useAchievementToasts } from "@/lib/store/progress";

type Tone = "info" | "success" | "achievement";
interface Toast {
  id: number;
  text: string;
  tone: Tone;
}

let nextId = 1;

export const useToasts = create<{ items: Toast[]; push: (text: string, tone?: Tone) => void; remove: (id: number) => void }>()((set) => ({
  items: [],
  push: (text, tone = "info") => {
    const id = nextId++;
    set((s) => ({ items: [...s.items.slice(-2), { id, text, tone }] }));
    setTimeout(() => set((s) => ({ items: s.items.filter((t) => t.id !== id) })), tone === "achievement" ? 4500 : 3000);
  },
  remove: (id) => set((s) => ({ items: s.items.filter((t) => t.id !== id) })),
}));

export function Toaster() {
  const { d, f } = useI18n();
  const items = useToasts((s) => s.items);
  const queue = useAchievementToasts((s) => s.queue);

  // Turn freshly unlocked achievements into toasts.
  useEffect(() => {
    if (!queue.length) return;
    const id = queue[0];
    const item = d.achievements.items[id as keyof typeof d.achievements.items];
    if (item) useToasts.getState().push(f(d.achievements.toast, { title: item.title }), "achievement");
    useAchievementToasts.getState().shift();
  }, [queue, d, f]);

  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 safe-bottom">
      <AnimatePresence initial={false}>
        {items.map((t) => {
          const Icon = t.tone === "achievement" ? Award : t.tone === "success" ? CheckCircle2 : Info;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              className="pointer-events-auto flex max-w-md items-center gap-2.5 rounded-xl border bg-card px-4 py-3 text-sm font-medium shadow-lg"
            >
              <Icon className={t.tone === "achievement" ? "size-4 text-warning" : t.tone === "success" ? "size-4 text-success" : "size-4 text-primary"} />
              {t.text}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
