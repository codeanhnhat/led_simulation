import { useState } from "react";
import { ChevronLeft, ChevronRight, Copy, Download, Power, RotateCcw, Repeat } from "lucide-react";
import { clsx } from "clsx";
import { EFFECTS, GROUPS, LEDS } from "@/lib/cube/engine";
import { useCube } from "@/lib/cube/store";

const SPEEDS = [
  { id: 50, label: "½" },
  { id: 100, label: "1×" },
  { id: 150, label: "1½" },
  { id: 200, label: "2×" },
];

const PINS = [
  ["MOSI / DS", "D11"],
  ["SCK / SH", "D13"],
  ["Chốt / ST", "D10"],
  ["Lớp 0–5", "D2–D7"],
  ["Lớp 6–7", "D8–D9"],
  ["Nhóm hiệu ứng", "A0–A3"],
  ["Tắt", "A4"],
  ["Reset", "A5"],
  ["Auto", "D12"],
];

export function ControlDeck() {
  const effect = useCube((s) => s.effect);
  const off = useCube((s) => s.off);
  const auto = useCube((s) => s.auto);
  const brightness = useCube((s) => s.brightness);
  const speed = useCube((s) => s.speed);
  const led = useCube((s) => s.led);
  const split = useCube((s) => s.split);
  const avgMa = useCube((s) => s.avgMa);
  const peakMa = useCube((s) => s.peakMa);
  const lit = useCube((s) => s.lit);
  const pressGroup = useCube((s) => s.pressGroup);
  const stepEffect = useCube((s) => s.stepEffect);
  const toggleOff = useCube((s) => s.toggleOff);
  const toggleAuto = useCube((s) => s.toggleAuto);
  const reset = useCube((s) => s.reset);
  const setBrightness = useCube((s) => s.setBrightness);
  const setSpeed = useCube((s) => s.setSpeed);
  const setLed = useCube((s) => s.setLed);
  const toggleSplit = useCube((s) => s.toggleSplit);

  const info = EFFECTS[effect];
  const group = Math.floor(effect / 5);
  const ms = Math.max(16, Math.round((info.ms * 100) / speed));
  const hot = peakMa > 400;
  const ledSpec = LEDS.find((item) => item.id === led) ?? LEDS[1];
  const perLed = Math.round(((5 - ledSpec.vf) / 330) * 1000 * 10) / 10;

  return (
    <div className="flex flex-col gap-3">
      <section className="panel">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="kicker">Đang xem {String(effect).padStart(2, "0")} / 19</p>
            <h2 className="mt-1 text-xl font-semibold leading-tight">{off ? "Đã tắt" : info.name}</h2>
            <p className="mt-1 text-sm text-muted">{info.hint}</p>
          </div>
          <p className="font-mono text-xs text-muted">{ms} ms</p>
        </div>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-surface-2 text-fg"
            onClick={() => stepEffect(-1)}
            aria-label="Hiệu ứng trước"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-surface-2 text-fg"
            onClick={() => stepEffect(1)}
            aria-label="Hiệu ứng sau"
          >
            <ChevronRight className="size-5" />
          </button>
          <p className="self-center text-sm text-muted">Phím ← → · cách = auto</p>
        </div>
      </section>

      <section className="panel">
        <p className="kicker">Nút trên mạch</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {GROUPS.map((item, index) => {
            const active = group === index && !off;
            return (
              <button
                key={item.pin}
                type="button"
                onClick={() => pressGroup(index)}
                className={clsx(
                  "flex min-h-14 flex-col items-start justify-center rounded-xl border px-3 py-2 text-left",
                  active
                    ? "border-primary bg-primary text-primary-fg"
                    : "border-line bg-surface-2 text-fg",
                )}
              >
                <span className="font-mono text-xs tracking-wider">{item.pin}</span>
                <span className="text-sm font-medium">
                  {item.name}
                  <span className={clsx("ml-2 font-mono text-xs", active ? "text-primary-fg" : "text-muted")}>
                    {item.range}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={toggleOff}
            className={clsx(
              "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2 text-sm font-medium",
              off ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface-2 text-fg",
            )}
          >
            <Power className="size-4" />
            A4
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-2 px-2 text-sm font-medium text-fg"
          >
            <RotateCcw className="size-4" />
            A5
          </button>
          <button
            type="button"
            onClick={toggleAuto}
            className={clsx(
              "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2 text-sm font-medium",
              auto ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface-2 text-fg",
            )}
          >
            <Repeat className="size-4" />
            D12
          </button>
        </div>
        <p className="mt-3 text-sm text-muted">
          A0–A3 chỉ vòng trong nhóm 5 hiệu ứng, giống firmware. Nút nối về GND, kéo lên sẵn trên Uno.
        </p>
      </section>

      <section className="panel">
        <p className="kicker">Độ sáng PWM</p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => setBrightness(step)}
              className={clsx(
                "min-h-11 rounded-xl border font-mono text-sm",
                brightness === step
                  ? "border-primary bg-primary text-primary-fg"
                  : "border-line bg-surface-2 text-fg",
              )}
            >
              {step}/4
            </button>
          ))}
        </div>
        <p className="kicker mt-4">Tốc độ</p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {SPEEDS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSpeed(item.id)}
              className={clsx(
                "min-h-11 rounded-xl border font-mono text-sm",
                speed === item.id
                  ? "border-primary bg-primary text-primary-fg"
                  : "border-line bg-surface-2 text-fg",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="kicker mt-4">Màu LED trên khối</p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {LEDS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLed(item.id)}
              className={clsx(
                "min-h-11 rounded-xl border text-sm",
                led === item.id ? "border-primary text-fg" : "border-line text-muted",
              )}
            >
              <span
                className="mr-1.5 inline-block size-2.5 rounded-full align-middle"
                style={{ background: item.color }}
              />
              {item.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">
          Màu chỉ để xem thử và tính dòng. Trở 330Ω, Vf {ledSpec.vf.toFixed(2)} V → khoảng {perLed} mA mỗi LED khi được cấp.
        </p>
      </section>

      <section className="panel">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="kicker">Dòng lấy từ Uno</p>
            <p className="mt-1 font-mono text-2xl font-medium text-fg">{avgMa} mA</p>
            <p className="text-sm text-muted">trung bình · {lit} LED đang tính</p>
          </div>
          <p className={clsx("text-right font-mono text-sm", hot ? "text-primary" : "text-muted")}>
            đỉnh {peakMa} mA
          </p>
        </div>
        <div className="meter mt-3" aria-hidden>
          <span style={{ width: `${Math.min(100, (Math.max(avgMa, peakMa) / 500) * 100)}%` }} />
          <i className="meter-tick" style={{ left: "70%" }} />
        </div>
        <div className="mt-1 flex justify-between font-mono text-xs text-muted">
          <span>0</span>
          <span>USB ~350</span>
          <span>500</span>
        </div>
        <button
          type="button"
          onClick={toggleSplit}
          className={clsx(
            "mt-3 min-h-11 w-full rounded-xl border px-3 text-left text-sm",
            split ? "border-primary text-fg" : "border-line bg-surface-2 text-muted",
          )}
        >
          <span className="font-medium text-fg">Chia cột {split ? "bật" : "tắt"}</span>
          <span className="mt-0.5 block text-muted">
            {split
              ? "COLUMN_SPLIT = 1 trong file .ino. Đỉnh dòng khoảng một nửa, an toàn hơn khi cắm USB."
              : "Sáng gấp đôi nhưng đỉnh có thể vượt 2N2222 và cầu chì USB. Chỉ dùng khi có nguồn 5V ≥ 1A."}
          </span>
        </button>
        {hot && (
          <p className="mt-2 text-sm text-primary">
            Đỉnh trên 400 mA — transistor và cổng USB đang ở vùng rủi ro.
          </p>
        )}
      </section>

      <FirmwareCard />

      <section className="panel">
        <p className="kicker">Chân Uno</p>
        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
          {PINS.map(([name, pin]) => (
            <div key={pin + name} className="flex items-baseline justify-between gap-2 border-b border-line pb-1">
              <dt className="text-sm text-muted">{name}</dt>
              <dd className="font-mono text-sm text-fg">{pin}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

function FirmwareCard() {
  const [copied, setCopied] = useState<"idle" | "ok" | "err">("idle");
  const [source, setSource] = useState<string | null>(null);

  async function copy() {
    try {
      const text = source ?? (await (await fetch("/led-cube-8x8x8.ino")).text());
      setSource(text);
      await navigator.clipboard.writeText(text);
      setCopied("ok");
    } catch {
      setCopied("err");
    }
    window.setTimeout(() => setCopied("idle"), 1600);
  }

  async function openSource(open: boolean) {
    if (!open || source) return;
    const text = await (await fetch("/led-cube-8x8x8.ino")).text();
    setSource(text);
  }

  return (
    <section className="panel">
      <p className="kicker">Firmware v2</p>
      <h3 className="mt-1 text-lg font-semibold">Sửa quét, giảm dòng, 20 hiệu ứng số nguyên</h3>
      <ul className="mt-3 flex flex-col gap-2 text-sm text-muted">
        <li>Ngắt quét đọc lại SPDR để xóa cờ SPIF. Bản cũ có thể chốt 595 trước khi đủ 8 byte.</li>
        <li>Đệm kép, khung không bị xé giữa lúc dịch bit.</li>
        <li>Chia cột 2 pha: khối sáng hết khoảng 290 mA đỉnh thay vì ~580 mA. Mỗi 74HC595 chỉ 4 LED một lúc.</li>
        <li>PWM 4 nấc, mặc định 3. EEPROM nhớ hiệu ứng, độ sáng, tốc độ.</li>
        <li>Không còn float. Mưa rơi xuống. Bóng 2×2 không cụt ở mép. Lập phương vẽ đủ 12 cạnh.</li>
        <li>Bỏ nháy trắng cả khối và nhiễu đặc — hai kiểu đó kéo dòng đỉnh.</li>
        <li>Lúc mở nguồn, mỗi lớp sáng một nhịp để kiểm tra transistor.</li>
      </ul>
      <p className="mt-3 text-sm text-fg">
        Base mỗi 2N2222 đi qua trở 470Ω. Đừng nối thẳng vào D2–D9. Đặt file vào thư mục cùng tên rồi mở bằng Arduino IDE, board Uno.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <a
          href="/led-cube-8x8x8.ino"
          download
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-3 text-sm font-medium text-primary-fg"
        >
          <Download className="size-4" />
          Tải .ino
        </a>
        <button
          type="button"
          onClick={copy}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface-2 px-3 text-sm font-medium text-fg"
        >
          <Copy className="size-4" />
          {copied === "ok" ? "Đã chép" : copied === "err" ? "Chép lỗi" : "Chép mã"}
        </button>
      </div>
      <p className="mt-3 font-mono text-xs text-muted">115200  ·  e0–19  b1–4  s50–200  a  o  r</p>
      <details
        className="mt-3"
        onToggle={(event) => openSource((event.currentTarget as HTMLDetailsElement).open)}
      >
        <summary className="text-sm text-fg">Xem toàn bộ mã</summary>
        <pre className="source">{source ?? "Đang tải…"}</pre>
      </details>
    </section>
  );
}
