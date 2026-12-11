"use client";
import { Download, Upload, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Segmented } from "@/components/ui/segmented";
import { Switch } from "@/components/ui/switch";
import { useToasts } from "@/components/layout/Toaster";
import { useI18n } from "@/hooks/use-i18n";
import { LOCALE_LABELS } from "@/lib/i18n";
import { useSettings, type BreakMinutes, type MotionPref } from "@/lib/store/settings";
import { applyImport, downloadExport, resetProgress } from "@/lib/store/transfer";
import { LOCALES, type FragmentSize, type Locale, type Theme } from "@/lib/types";

function Row({ title, desc, children, htmlFor }: { title: string; desc?: string; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <label htmlFor={htmlFor} className="text-sm font-semibold">{title}</label>
        {desc && <p className="text-sm text-muted-foreground">{desc}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card px-5 py-2">
      <h2 className="pt-3 font-display text-base font-bold">{title}</h2>
      <div className="divide-y">{children}</div>
    </section>
  );
}

export function SettingsPanel() {
  const { d, f } = useI18n();
  const s = useSettings();
  const push = useToasts((t) => t.push);
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirm, setConfirm] = useState(false);

  return (
    <div className="grid gap-5">
      <Section title={d.settings.appearance}>
        <Row title={d.settings.language}>
          <Segmented<Locale>
            label={d.settings.language}
            value={s.locale}
            onChange={(v) => s.setLocale(v)}
            options={LOCALES.map((l) => ({ value: l, label: <span lang={LOCALE_LABELS[l].htmlLang}>{LOCALE_LABELS[l].label}</span> }))}
          />
        </Row>
        <Row title={d.settings.theme}>
          <Segmented<Theme>
            label={d.settings.theme}
            value={s.theme}
            onChange={(v) => s.set({ theme: v })}
            options={(["light", "dark", "system"] as const).map((t) => ({ value: t, label: d.header[t] }))}
          />
        </Row>
        <Row title={d.settings.motion}>
          <Segmented<MotionPref>
            label={d.settings.motion}
            value={s.motion}
            onChange={(v) => s.set({ motion: v })}
            options={[
              { value: "system", label: d.settings.motionSystem },
              { value: "reduce", label: d.settings.motionReduce },
              { value: "full", label: d.settings.motionFull },
            ]}
          />
        </Row>
        <Row title={d.settings.sound} desc={d.settings.soundDesc} htmlFor="sound">
          <Switch id="sound" checked={s.sound} onCheckedChange={(v) => s.set({ sound: v })} />
        </Row>
      </Section>

      <Section title={d.settings.gameplay}>
        <Row title={d.settings.autoNext} desc={d.settings.autoNextDesc} htmlFor="autonext">
          <Switch id="autonext" checked={s.autoNext} onCheckedChange={(v) => s.set({ autoNext: v })} />
        </Row>
        <Row title={d.fragment.label}>
          <Segmented<FragmentSize>
            label={d.fragment.label}
            value={s.fragmentSize}
            onChange={(v) => s.set({ fragmentSize: v })}
            options={(["large", "medium", "small"] as const).map((v) => ({ value: v, label: d.fragment[v] }))}
          />
        </Row>
      </Section>

      <Section title={d.settings.wellbeing}>
        <Row title={d.settings.breakReminder} desc={d.settings.breakDesc}>
          <Segmented<string>
            label={d.settings.breakReminder}
            value={String(s.breakMinutes)}
            onChange={(v) => s.set({ breakMinutes: Number(v) as BreakMinutes })}
            options={[
              { value: "0", label: d.settings.breakOff },
              ...([15, 30, 60] as const).map((m) => ({ value: String(m), label: f(d.settings.breakMinutes, { n: m }) })),
            ]}
          />
        </Row>
      </Section>

      <Section title={d.settings.data}>
        <div className="grid gap-3 py-4">
          <p className="text-sm text-muted-foreground">{d.settings.dataDesc}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={downloadExport} data-testid="export">
              <Download /> {d.settings.export}
            </Button>
            <Button variant="outline" onClick={() => fileRef.current?.click()} data-testid="import">
              <Upload /> {d.settings.import}
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              data-testid="import-file"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                try {
                  applyImport(await file.text());
                  push(d.settings.importDone, "success");
                } catch {
                  push(d.settings.importError, "info");
                }
              }}
            />
            <Button variant="outline" className="text-danger hover:text-danger" onClick={() => setConfirm(true)} data-testid="reset">
              <Trash2 /> {d.settings.reset}
            </Button>
          </div>
        </div>
      </Section>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent closeLabel={d.common.close} className="max-w-md">
          <DialogHeader>
            <DialogTitle>{d.settings.reset}</DialogTitle>
            <DialogDescription>{d.settings.resetConfirm}</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirm(false)}>{d.settings.cancel}</Button>
            <Button
              variant="danger"
              data-testid="reset-confirm"
              onClick={() => {
                resetProgress();
                setConfirm(false);
                push(d.settings.resetDone, "success");
              }}
            >
              {d.settings.confirm}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
