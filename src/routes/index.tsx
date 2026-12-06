import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CubeStage } from "@/components/cube-stage";
import { ControlDeck } from "@/components/control-deck";
import { EFFECTS } from "@/lib/cube/engine";
import { useCube } from "@/lib/cube/store";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({
    meta: [
      { title: "CUBE 8 — khối LED 8×8×8" },
      {
        name: "description",
        content:
          "Xem trước 20 hiệu ứng khối LED 8×8×8 và tải firmware Arduino Uno đã tối ưu dòng quét.",
      },
    ],
  }),
});

function Home() {
  const effect = useCube((s) => s.effect);
  const off = useCube((s) => s.off);
  const auto = useCube((s) => s.auto);
  const avgMa = useCube((s) => s.avgMa);
  const peakMa = useCube((s) => s.peakMa);
  const info = EFFECTS[effect];

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      if (event.key === "ArrowRight") useCube.getState().stepEffect(1);
      else if (event.key === "ArrowLeft") useCube.getState().stepEffect(-1);
      else if (event.key === " ") {
        event.preventDefault();
        useCube.getState().toggleAuto();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="min-h-dvh bg-bg text-fg">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 pt-4 pb-3 lg:px-6">
        <div className="flex items-center gap-3">
          <span className="mark" aria-hidden>
            <i />
            <i />
            <i />
            <i />
          </span>
          <div>
            <p className="text-lg font-semibold leading-none tracking-tight">CUBE 8</p>
            <p className="mt-1 text-sm text-muted">Khối LED 8×8×8 · Uno R3</p>
          </div>
        </div>
        <p className="font-mono text-xs text-muted">{auto ? "AUTO" : "THỦ CÔNG"}</p>
      </header>

      <main className="layout">
        <div className="stage-wrap">
          <section className="stage" aria-label="Khối LED mô phỏng">
            <CubeStage />
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
              <div>
                <p className="kicker">Hiệu ứng {String(effect).padStart(2, "0")}</p>
                <h1 className="mt-1 text-2xl font-semibold leading-tight">{off ? "Tắt" : info.name}</h1>
              </div>
              <div className="rounded-xl border border-line bg-surface px-3 py-2 text-right">
                <p className="font-mono text-lg leading-none">{avgMa} mA</p>
                <p className="mt-1 font-mono text-xs text-muted">đỉnh {peakMa}</p>
              </div>
            </div>
            <p className="pointer-events-none absolute inset-x-0 bottom-0 p-4 text-sm text-muted">
              Kéo để xoay · hai ngón hoặc cuộn để lại gần
            </p>
          </section>
        </div>
        <ControlDeck />
      </main>
    </div>
  );
}
