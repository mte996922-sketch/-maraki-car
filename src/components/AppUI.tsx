import { useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type PointerEvent as ReactPointerEvent, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { toast } from "sonner";
import { cn } from "../lib/utils";
import { useI18n } from "../i18n";
import { daysLeft, type ApplicationStatus } from "../store";

export function Link({
  href,
  className,
  onClick,
  children,
}: {
  href: string;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <a href={href} className={className} onClick={onClick}>
      {children}
    </a>
  );
}

export function Button({
  children,
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "gold" | "outline" | "ghost" }) {
  const styles: Record<string, string> = {
    primary: "bg-deep text-white hover:bg-[#0f5138] shadow-sm",
    gold: "bg-gold text-[#1B1602] hover:bg-[#d8b12f] shadow-sm",
    outline: "border border-[#D6DCD4] bg-white text-ink hover:border-deep hover:bg-[#F3F6F1]",
    ghost: "text-deep hover:bg-[#EDF2EC]",
  };
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
        styles[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Field({ label, hint, error, htmlFor, children }: { label: string; hint?: string; error?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="flex flex-col gap-1.5">
      <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#4B5B53]">{label}</span>
      {children}
      {hint ? <span className="text-[13px] text-[#5F6E66]">{hint}</span> : null}
      {error ? <span className="text-[13px] font-medium text-rose-700">{error}</span> : null}
    </label>
  );
}

const inputBase =
  "min-h-11 w-full rounded-xl border border-[#D6DCD4] bg-white px-3.5 py-2.5 text-[16px] text-ink outline-none transition placeholder:text-[#8C988F] focus:border-deep focus:ring-2 focus:ring-deep/15";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputBase, className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(inputBase, "min-h-[96px] resize-y", className)} {...props} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(inputBase, "appearance-none pr-9", className)} {...props}>
      {children}
    </select>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border border-[#E1E6DE] bg-white p-5 shadow-[0_1px_2px_rgba(16,32,26,0.06)] sm:p-6", className)}>{children}</div>;
}

export function SectionHead({ kicker, title, sub, align = "left" }: { kicker?: string; title: string; sub?: string; align?: "left" | "center" }) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      {kicker ? <p className="mb-2 text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{kicker}</p> : null}
      <h2 className="text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-[34px]">{title}</h2>
      {sub ? <p className="mt-3 text-[16px] leading-relaxed text-[#4B5B53]">{sub}</p> : null}
    </div>
  );
}

const statusStyles: Record<ApplicationStatus, string> = {
  submitted: "border-sky-200 bg-sky-50 text-sky-900",
  under_review: "border-amber-200 bg-amber-50 text-amber-900",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-900",
  rejected: "border-rose-200 bg-rose-50 text-rose-900",
  contract_ready: "border-gold/50 bg-[#FBF5DF] text-[#6B5410]",
  contract_signed: "border-deep bg-deep text-white",
  vehicle_processing: "border-teal-200 bg-teal-50 text-teal-900",
  shipped: "border-[#B9CFC6] bg-[#E8F0EC] text-deep",
  delivered: "border-emerald-700 bg-emerald-700 text-white",
};

export function StatusChip({ status }: { status: ApplicationStatus }) {
  const { t } = useI18n();
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-semibold", statusStyles[status])}>
      {t(`status_${status}`)}
    </span>
  );
}

export function Empty({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[#C9D2C7] bg-[#FBFCFA] px-6 py-10 text-center">
      <p className="max-w-md text-[16px] text-[#4B5B53]">{title}</p>
      {action}
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const { t } = useI18n();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[#E1E6DE] bg-white p-5 sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h3 className="text-[20px] font-bold text-ink">{title}</h3>
          <button onClick={onClose} className="rounded-lg px-2 py-1 text-[13px] font-semibold text-[#5F6E66] hover:bg-[#F1F4EF]" type="button">
            {t("common_close")}
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function FileField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value?: string;
  onChange: (dataUrl: string | undefined) => void;
}) {
  const { t } = useI18n();
  const inputId = `file-${label.replace(/\s+/g, "-")}`;
  const read = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 1_500_000) {
      toast.error(t("toast_file_big"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange(typeof reader.result === "string" ? reader.result : undefined);
    reader.readAsDataURL(file);
  };
  return (
    <Field label={label} hint={hint} htmlFor={inputId}>
      <div className="flex items-center gap-3">
        {value ? <img src={value} alt={label} width={56} height={56} className="h-14 w-14 rounded-lg border border-[#E1E6DE] object-cover" /> : null}
        <input
          id={inputId}
          type="file"
          accept="image/*"
          onChange={(e) => read(e.target.files?.[0])}
          className="w-full rounded-xl border border-[#D6DCD4] bg-white px-3 py-2.5 text-[15px] file:mr-3 file:rounded-lg file:border-0 file:bg-[#EDF2EC] file:px-3 file:py-1.5 file:text-[13px] file:font-semibold file:text-deep"
        />
      </div>
    </Field>
  );
}

export function SignaturePad({ onChange }: { onChange: (dataUrl: string | null) => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const { t } = useI18n();

  const point = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / Math.max(rect.width, 1)) * canvas.width,
      y: ((event.clientY - rect.top) / Math.max(rect.height, 1)) * canvas.height,
    };
  };

  const start = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.setPointerCapture(event.pointerId);
    drawing.current = true;
    const p = point(event);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#10201A";
  };

  const move = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const p = point(event);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const end = () => {
    if (!drawing.current) return;
    drawing.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    onChange(canvas.toDataURL("image/png"));
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onChange(null);
  };

  return (
    <div>
      <canvas
        ref={canvasRef}
        width={820}
        height={260}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerLeave={end}
        className="h-[170px] w-full touch-none rounded-xl border border-dashed border-[#B9C4B7] bg-[#FBFCFA]"
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-[13px] text-[#5F6E66]">{t("contract_sign_note")}</p>
        <button type="button" onClick={clear} className="rounded-lg px-2 py-1 text-[13px] font-semibold text-[#5F6E66] hover:bg-[#F1F4EF]">
          {t("common_clear")}
        </button>
      </div>
    </div>
  );
}

const stageOf = (status: ApplicationStatus): number => {
  if (status === "contract_signed") return 1;
  if (status === "vehicle_processing") return 2;
  if (status === "shipped") return 3;
  if (status === "delivered") return 4;
  return 0;
};

export function DeliveryTimeline({ status, dueDate, contractDate }: { status: ApplicationStatus; dueDate: string; contractDate: string }) {
  const { t, date } = useI18n();
  const stage = stageOf(status);
  const left = daysLeft(dueDate);
  const labels = [t("timeline_stage_signed"), t("timeline_stage_processing"), t("timeline_stage_shipped"), t("timeline_stage_delivered")];
  const progress = Math.min(100, (Math.max(stage - 1, 0) / 3) * 100);

  return (
    <div className="rounded-2xl border border-[#E1E6DE] bg-white p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-gold">{t("timeline_title")}</p>
          <p className="mt-1 text-[15px] text-[#4B5B53]">
            {t("timeline_due")}: <span className="font-semibold text-ink">{date(dueDate)}</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#5F6E66]">{t("timeline_days_left")}</p>
          <p className="text-[28px] font-extrabold leading-none text-deep">{status === "delivered" ? 0 : Math.max(left, 0)}</p>
        </div>
      </div>

      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#E7ECE4]">
        <div
          className="h-full rounded-full bg-deep transition-[width] duration-700"
          style={{ width: `${status === "delivered" ? 100 : progress}%` }}
        />
      </div>

      <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {labels.map((label, index) => {
          const done = stage >= index + 1;
          return (
            <li key={label} className="flex items-start gap-2">
              <span
                className={cn(
                  "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[12px] font-bold",
                  done ? "border-deep bg-deep text-white" : "border-[#C9D2C7] bg-white text-[#8C988F]",
                )}
              >
                {index + 1}
              </span>
              <span className={cn("text-[14px] leading-snug", done ? "font-semibold text-ink" : "text-[#6B7A72]")}>{label}</span>
            </li>
          );
        })}
      </ol>

      <p className="mt-4 text-[13px] text-[#5F6E66]">
        {t("timeline_due")}: {date(contractDate)} → {date(dueDate)} · {t("common_months")} 2
      </p>
    </div>
  );
}