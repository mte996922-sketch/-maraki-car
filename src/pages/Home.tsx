import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BatteryCharging, CheckCircle, Gauge, Lightning, MapPin, Phone, Timer } from "@phosphor-icons/react";
import { Link, SectionHead } from "../components/AppUI";
import { IMAGES } from "../data/vehicle";
import { useI18n } from "../i18n";
import { getVehicle, useDB } from "../store";

const EASE = [0.16, 1, 0.3, 1] as const;

function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { y: 26 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export default function Home() {
  const { t, etb } = useI18n();
  const reduce = useReducedMotion();
  const vehicle = getVehicle(useDB());
  const price = vehicle?.price ?? 2950000;

  const facts = [
    { icon: BatteryCharging, label: t("home_stat_battery"), value: `${vehicle?.batteryKwh ?? 38} kWh` },
    { icon: Gauge, label: t("home_stat_range"), value: `${vehicle?.rangeKm ?? 405} km` },
    { icon: Lightning, label: t("home_stat_charge"), value: `${vehicle?.chargeMinutes ?? 40} min` },
    { icon: Timer, label: t("home_stat_delivery"), value: t("home_stat_delivery_value") },
  ];

  const gallery = [
    { src: IMAGES.front, label: t("home_gallery_exterior") },
    { src: IMAGES.interior, label: t("home_gallery_interior") },
    { src: IMAGES.charging, label: t("home_gallery_charging") },
    { src: IMAGES.variant, label: t("home_gallery_variant") },
  ];

  const steps = [
    { n: "01", title: t("home_step1_title"), body: t("home_step1_body") },
    { n: "02", title: t("home_step2_title"), body: t("home_step2_body") },
    { n: "03", title: t("home_step3_title"), body: t("home_step3_body") },
  ];

  return (
    <div>
      <section className="relative isolate flex min-h-[86vh] items-center overflow-hidden bg-deep">
        <motion.img
          src={IMAGES.hero}
          alt="BYD Seagull electric hatchback on an Addis Ababa street at golden hour"
          width={1920}
          height={1080}
          loading="eager"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ scale: 1 }}
          animate={reduce ? { scale: 1 } : { scale: 1.07 }}
          transition={{ duration: 22, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-black/10" />
        <div className="relative mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
          <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-gold">{t("home_kicker")}</p>
          <h1 className="mt-4 max-w-3xl text-[40px] font-extrabold leading-[1.04] tracking-[-0.03em] text-white sm:text-[56px] lg:text-[70px]">
            {t("home_title")}
          </h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-white/85">{t("home_sub")}</p>

          <div className="mt-7 inline-flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 backdrop-blur-sm">
            <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-gold">{t("home_price_label")}</span>
            <span className="text-[22px] font-extrabold text-white">{etb(price)}</span>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="#/apply"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-gold px-6 text-[16px] font-extrabold text-[#1B1602] transition hover:bg-[#d8b12f]"
            >
              {t("home_cta_apply")}
              <ArrowRight size={18} weight="bold" />
            </Link>
            <Link
              href="#/vehicle"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/40 px-6 text-[16px] font-bold text-white transition hover:bg-white/10"
            >
              {t("home_cta_specs")}
            </Link>
            <a
              href="#contact"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl px-4 text-[16px] font-bold text-white/85 underline decoration-gold decoration-2 underline-offset-4"
            >
              {t("home_cta_contact")}
            </a>
          </div>

          <dl className="mt-10 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label} className="rounded-xl border border-white/20 bg-black/25 px-3.5 py-3 backdrop-blur-sm">
                <fact.icon size={20} weight="duotone" className="text-gold" />
                <dt className="mt-1.5 text-[12px] font-semibold uppercase tracking-[0.1em] text-white/70">{fact.label}</dt>
                <dd className="text-[16px] font-extrabold text-white">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <Reveal>
            <SectionHead kicker={t("home_loan_kicker")} title={t("home_loan_title")} sub={t("home_loan_body")} />
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="#/vehicle"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-deep px-5 text-[15px] font-bold text-white transition hover:bg-[#0f5138]"
              >
                {t("home_loan_cta")}
                <ArrowRight size={17} weight="bold" />
              </Link>
              <Link
                href="#/auth"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#D6DCD4] bg-white px-5 text-[15px] font-bold text-ink transition hover:border-deep"
              >
                {t("nav_register")}
              </Link>
            </div>
          </Reveal>

          <Reveal className="rounded-2xl border border-[#E1E6DE] bg-white p-6 shadow-[0_10px_30px_-22px_rgba(16,32,26,0.45)]">
            <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{t("veh_payment_title")}</p>
            <ul className="mt-4 space-y-4">
              <li className="flex gap-3">
                <CheckCircle size={22} weight="duotone" className="mt-0.5 shrink-0 text-deep" />
                <div>
                  <p className="text-[16px] font-bold text-ink">{t("veh_payment_cash")}</p>
                  <p className="text-[15px] text-[#4B5B53]">{t("veh_payment_cash_note")}</p>
                </div>
              </li>
              <li className="flex gap-3">
                <CheckCircle size={22} weight="duotone" className="mt-0.5 shrink-0 text-deep" />
                <div>
                  <p className="text-[16px] font-bold text-ink">{t("veh_payment_loan")}</p>
                  <p className="text-[15px] text-[#4B5B53]">{t("veh_payment_loan_note")}</p>
                </div>
              </li>
            </ul>
            <div className="mt-5 rounded-xl bg-[#F4F7F2] p-4">
              <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#5F6E66]">{t("home_price_label")}</p>
              <p className="text-[24px] font-extrabold text-deep">{etb(price)}</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-[#E1E6DE] bg-white">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
          <Reveal>
            <SectionHead kicker={t("home_steps_kicker")} title={t("home_steps_title")} sub={t("home_steps_sub")} />
          </Reveal>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {steps.map((step) => (
              <Reveal key={step.n}>
                <div className="h-full rounded-2xl border border-[#E1E6DE] bg-[#FBFCFA] p-6">
                  <span className="font-mono text-[13px] font-bold tracking-[0.2em] text-gold">{step.n}</span>
                  <h3 className="mt-3 text-[19px] font-extrabold text-ink">{step.title}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-[#4B5B53]">{step.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
        <Reveal>
          <SectionHead kicker={t("home_showcase_kicker")} title={t("home_showcase_title")} sub={t("home_showcase_body")} />
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {gallery.map((shot, index) => (
            <motion.figure
              key={shot.label}
              whileHover={reduce ? undefined : { y: -6 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="group overflow-hidden rounded-2xl border border-[#E1E6DE] bg-white shadow-[0_1px_2px_rgba(16,32,26,0.06)]"
            >
              <div className="overflow-hidden">
                <img
                  src={shot.src}
                  alt={shot.label}
                  width={1024}
                  height={640}
                  loading={index < 2 ? "eager" : "lazy"}
                  decoding="async"
                  className="h-56 w-full object-cover transition duration-500 group-hover:scale-[1.04] sm:h-64"
                />
              </div>
              <figcaption className="flex items-center justify-between px-4 py-3">
                <span className="text-[15px] font-semibold text-ink">{shot.label}</span>
                <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#7A887F]">BYD</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
        <div className="mt-6">
          <Link
            href="#/vehicle"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#D6DCD4] bg-white px-5 text-[15px] font-bold text-deep transition hover:border-deep"
          >
            {t("home_cta_specs")}
            <ArrowRight size={17} weight="bold" />
          </Link>
        </div>
      </section>

      <section className="bg-[#F1F4EF]">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:items-center lg:py-20">
          <Reveal>
            <img
              src={IMAGES.handover}
              alt="Key handover at the MARAKI showroom in Addis Ababa"
              width={1024}
              height={768}
              loading="lazy"
              decoding="async"
              className="h-72 w-full rounded-2xl border border-[#DDE3D9] object-cover shadow-[0_12px_40px_-28px_rgba(16,32,26,0.6)] sm:h-80"
            />
          </Reveal>
          <Reveal>
            <SectionHead kicker={t("home_gallery_exterior")} title={t("home_handover_title")} sub={t("home_handover_body")} />
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#DDE3D9] bg-white p-4">
                <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-gold">{t("contract_due_note")}</p>
                <p className="mt-1 text-[16px] font-extrabold text-deep">{t("home_stat_delivery_value")}</p>
              </div>
              <div className="rounded-xl border border-[#DDE3D9] bg-white p-4">
                <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-gold">{t("veh_stock")}</p>
                <p className="mt-1 text-[16px] font-extrabold text-deep">
                  {vehicle?.stock ?? 6} {t("veh_units")}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="contact" className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-16 sm:px-8 lg:py-20">
        <div className="rounded-3xl bg-deep px-6 py-10 text-white sm:px-10 sm:py-12">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-gold">{t("home_contact_kicker")}</p>
              <h2 className="mt-3 max-w-xl text-[26px] font-extrabold leading-tight sm:text-[34px]">{t("home_contact_title")}</h2>
              <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-white/80">{t("home_contact_body")}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="tel:+251952867007"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold px-5 text-[15px] font-extrabold text-[#1B1602] transition hover:bg-[#d8b12f]"
                >
                  <Phone size={17} weight="bold" />
                  {t("footer_phone")}
                </a>
                <Link
                  href="#/apply"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/40 px-5 text-[15px] font-bold text-white transition hover:bg-white/10"
                >
                  {t("home_cta_apply")}
                  <ArrowRight size={17} weight="bold" />
                </Link>
              </div>
            </div>
            <ul className="space-y-4 text-[15px] text-white/85">
              <li className="flex items-start gap-3">
                <MapPin size={20} weight="duotone" className="mt-0.5 shrink-0 text-gold" />
                <a href="https://maps.google.com/?q=Bole+Road+Addis+Ababa" target="_blank" rel="noreferrer" className="hover:text-gold">
                  {t("footer_address")}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Timer size={20} weight="duotone" className="mt-0.5 shrink-0 text-gold" />
                <span>{t("footer_hours")}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone size={20} weight="duotone" className="mt-0.5 shrink-0 text-gold" />
                <a href="tel:+251952867007" className="hover:text-gold">
                  +251 952 867 007
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}