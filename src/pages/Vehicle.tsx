import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Bank, BatteryCharging, CheckCircle, Gauge, Lightning, Timer } from "@phosphor-icons/react";
import { Link, SectionHead } from "../components/AppUI";
import { LOAN_TERMS } from "../data/vehicle";
import { useI18n } from "../i18n";
import { getVehicle, monthlyInstallment, useDB } from "../store";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function VehiclePage() {
  const { t, etb } = useI18n();
  const reduce = useReducedMotion();
  const vehicle = getVehicle(useDB());
  const price = vehicle?.price ?? 2950000;
  const images = vehicle?.images ?? [];
  const [active, setActive] = useState(0);
  const minDown = Math.round(price * 0.2);
  const maxDown = Math.round(price * 0.8);
  const [down, setDown] = useState(minDown);
  const [term, setTerm] = useState(36);

  const safeDown = Math.min(Math.max(down, minDown), maxDown);
  const loanAmount = Math.max(price - safeDown, 0);
  const monthly = monthlyInstallment(loanAmount, term);

  const specs = [
    { icon: BatteryCharging, label: t("spec_battery"), value: `${vehicle?.batteryKwh ?? 38} kWh` },
    { icon: Gauge, label: t("spec_range"), value: `${vehicle?.rangeKm ?? 405} km` },
    { icon: Lightning, label: t("spec_motor"), value: `${vehicle?.motorKw ?? 55} kW` },
    { icon: Timer, label: t("spec_charge"), value: `${vehicle?.chargeMinutes ?? 40} min` },
    { icon: Gauge, label: t("spec_top_speed"), value: `${vehicle?.topSpeedKmh ?? 130} km/h` },
    { icon: CheckCircle, label: t("spec_seats"), value: String(vehicle?.seats ?? 5) },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
      <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{t("veh_kicker")}</p>
      <div className="mt-3 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div>
          <motion.div
            key={active}
            initial={reduce ? false : { scale: 1.02 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="overflow-hidden rounded-2xl border border-[#E1E6DE] bg-white"
          >
            {images[active] ? (
              <img
                src={images[active]}
                alt={`BYD Seagull ${active + 1}`}
                width={1280}
                height={800}
                loading="eager"
                decoding="async"
                className="h-[260px] w-full object-cover sm:h-[400px]"
              />
            ) : null}
          </motion.div>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {images.map((src, index) => (
              <button
                key={src}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`${t("veh_gallery_hint")} ${index + 1}`}
                className={`overflow-hidden rounded-lg border transition ${
                  index === active ? "border-deep ring-2 ring-deep/25" : "border-[#E1E6DE] hover:border-deep/50"
                }`}
              >
                <img src={src} alt="" width={200} height={120} loading="lazy" decoding="async" className="h-14 w-full object-cover sm:h-16" />
              </button>
            ))}
          </div>
          <p className="mt-2 text-[13px] text-[#5F6E66]">{t("veh_gallery_hint")}</p>
        </div>

        <div className="rounded-2xl border border-[#E1E6DE] bg-white p-6">
          <h1 className="text-[30px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-[38px]">{t("veh_title")}</h1>
          <p className="mt-1 text-[14px] font-semibold uppercase tracking-[0.12em] text-[#6B7A72]">{vehicle?.trim ?? "Comfort 38 kWh"}</p>
          <p className="mt-4 text-[16px] leading-relaxed text-[#4B5B53]">{t("veh_lead")}</p>

          <div className="mt-5 rounded-xl bg-[#F4F7F2] p-4">
            <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#5F6E66]">{t("common_price")}</p>
            <p className="text-[26px] font-extrabold text-deep">{etb(price)}</p>
            <p className="mt-1 text-[13px] text-[#5F6E66]">
              {t("veh_stock")}: {vehicle?.stock ?? 6} {t("veh_units")}
            </p>
          </div>

          <Link
            href="#/apply"
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-deep px-6 text-[16px] font-extrabold text-white transition hover:bg-[#0f5138]"
          >
            {t("veh_apply_cta")}
            <ArrowRight size={18} weight="bold" />
          </Link>
        </div>
      </div>

      <section className="mt-12">
        <SectionHead title={t("veh_specs_title")} />
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {specs.map((spec) => (
            <div key={spec.label} className="flex items-start gap-3 rounded-2xl border border-[#E1E6DE] bg-white p-4">
              <spec.icon size={22} weight="duotone" className="mt-0.5 shrink-0 text-deep" />
              <div>
                <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#5F6E66]">{spec.label}</p>
                <p className="text-[17px] font-extrabold text-ink">{spec.value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E1E6DE] bg-white p-6">
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{t("veh_colors_title")}</p>
          <ul className="mt-4 flex flex-wrap gap-3">
            {(vehicle?.colors ?? []).map((color) => (
              <li key={color.key} className="flex items-center gap-2 rounded-xl border border-[#E1E6DE] bg-[#FBFCFA] px-3 py-2">
                <span className="h-6 w-6 rounded-full border border-[#CDD4CB]" style={{ backgroundColor: color.hex }} aria-hidden="true" />
                <span className="text-[15px] font-semibold text-ink">{t(color.key)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{t("veh_delivery_title")}</p>
          <p className="mt-2 text-[16px] leading-relaxed text-[#4B5B53]">{t("veh_delivery_body")}</p>
        </div>

        <div className="rounded-2xl border border-deep/20 bg-deep p-6 text-white">
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{t("calc_title")}</p>
          <label htmlFor="down" className="mt-4 flex items-baseline justify-between text-[14px] font-semibold text-white/80">
            <span>{t("calc_down")}</span>
            <span className="text-[16px] font-extrabold text-white">{etb(safeDown)}</span>
          </label>
          <input
            id="down"
            type="range"
            min={minDown}
            max={maxDown}
            step={25000}
            value={safeDown}
            onChange={(event) => setDown(Number(event.target.value))}
            className="mt-2 w-full accent-[#C9A227]"
          />
          <p className="text-[13px] text-white/60">{t("apply_down_hint")}</p>

          <label htmlFor="term" className="mt-5 block text-[14px] font-semibold text-white/80">
            {t("calc_term")}
          </label>
          <select
            id="term"
            value={term}
            onChange={(event) => setTerm(Number(event.target.value))}
            className="mt-2 min-h-11 w-full rounded-xl border border-white/25 bg-white/10 px-3 text-[16px] font-semibold text-white outline-none focus:border-gold"
          >
            {LOAN_TERMS.map((months) => (
              <option key={months} value={months} className="text-ink">
                {months} {t("common_months")}
              </option>
            ))}
          </select>

          <dl className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-black/20 p-3">
              <dt className="text-[12px] font-semibold uppercase tracking-[0.1em] text-white/65">{t("calc_loan_amount")}</dt>
              <dd className="text-[17px] font-extrabold text-white">{etb(loanAmount)}</dd>
            </div>
            <div className="rounded-xl bg-gold p-3 text-[#1B1602]">
              <dt className="text-[12px] font-bold uppercase tracking-[0.1em]">{t("calc_monthly")}</dt>
              <dd className="text-[17px] font-extrabold">{etb(monthly)}</dd>
            </div>
          </dl>
          <p className="mt-3 flex items-start gap-2 text-[13px] text-white/60">
            <Bank size={16} weight="bold" className="mt-0.5 shrink-0" />
            {t("calc_note")}
          </p>
        </div>
      </section>

      <section className="mt-10 rounded-2xl border border-[#E1E6DE] bg-[#FBFCFA] p-6">
        <h2 className="text-[20px] font-extrabold text-ink">{t("veh_payment_title")}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E1E6DE] bg-white p-4">
            <p className="text-[16px] font-bold text-ink">{t("veh_payment_cash")}</p>
            <p className="mt-1 text-[15px] text-[#4B5B53]">{t("veh_payment_cash_note")}</p>
          </div>
          <div className="rounded-xl border border-deep/25 bg-white p-4 ring-1 ring-deep/10">
            <p className="text-[16px] font-bold text-ink">{t("veh_payment_loan")}</p>
            <p className="mt-1 text-[15px] text-[#4B5B53]">{t("veh_payment_loan_note")}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
