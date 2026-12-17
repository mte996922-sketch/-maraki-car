import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight } from "@phosphor-icons/react";
import { Button, Card, FileField, Field, Input, Link, Select } from "../components/AppUI";
import { BANKS, LOAN_TERMS } from "../data/vehicle";
import { useI18n } from "../i18n";
import { getVehicle, monthlyInstallment, submitApplication, useCurrentUser, useDB } from "../store";

const go = (hash: string) => {
  window.location.hash = hash;
};

export default function Apply() {
  const { t, etb } = useI18n();
  const db = useDB();
  const user = useCurrentUser();
  const vehicle = getVehicle(db);
  const price = vehicle?.price ?? 2950000;
  const minDown = Math.round(price * 0.2);
  const [step, setStep] = useState(1);
  const [down, setDown] = useState(minDown);
  const [term, setTerm] = useState(36);
  const [bank, setBank] = useState(BANKS[0]);
  const [job, setJob] = useState(user?.job ?? "");
  const [income, setIncome] = useState(user?.monthlyIncome ? String(user.monthlyIncome) : "");
  const [docs, setDocs] = useState<(string | undefined)[]>([undefined, undefined]);

  const loanAmount = Math.max(price - down, 0);
  const monthly = monthlyInstallment(loanAmount, term);

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <Card>
          <h1 className="text-[26px] font-extrabold text-ink">{t("apply_title")}</h1>
          <p className="mt-2 text-[16px] leading-relaxed text-[#4B5B53]">{t("toast_need_login")}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="#/auth"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-deep px-5 text-[15px] font-bold text-white transition hover:bg-[#0f5138]"
            >
              {t("nav_login")}
              <ArrowRight size={17} weight="bold" />
            </Link>
            <Link
              href="#/vehicle"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#D6DCD4] bg-white px-5 text-[15px] font-bold text-ink transition hover:border-deep"
            >
              {t("nav_vehicle")}
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const submit = () => {
    if (!job.trim() || !income) {
      toast.error(t("toast_fill_fields"));
      return;
    }
    submitApplication({
      userId: user.id,
      vehicleId: vehicle?.id ?? "veh-seagull",
      downPayment: down,
      loanTermMonths: term,
      bank,
      job,
      income: Number(income),
      docDataUrls: docs.filter((d): d is string => Boolean(d)),
    });
    toast.success(t("toast_app_submitted"));
    go("#/dashboard");
  };

  const steps = [t("apply_step1"), t("apply_step2"), t("apply_step3")];

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 lg:py-14">
      <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{t("brand_name")}</p>
      <h1 className="mt-2 text-[30px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-[38px]">{t("apply_title")}</h1>
      <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-[#4B5B53]">{t("apply_sub")}</p>

      <ol className="mt-6 flex flex-wrap gap-2">
        {steps.map((label, index) => {
          const active = step === index + 1;
          return (
            <li key={label}>
              <button
                type="button"
                onClick={() => setStep(index + 1)}
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-[14px] font-bold transition ${
                  active ? "border-deep bg-deep text-white" : "border-[#D6DCD4] bg-white text-[#40514A] hover:border-deep"
                }`}
              >
                <span className={`font-mono text-[12px] ${active ? "text-gold" : "text-[#8C988F]"}`}>0{index + 1}</span>
                {label}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
        <Card>
          {step === 1 ? (
            <div className="grid gap-5">
              <div className="rounded-xl bg-[#F4F7F2] p-4">
                <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#5F6E66]">{t("apply_vehicle")}</p>
                <p className="text-[18px] font-extrabold text-ink">{vehicle?.model ?? "BYD Seagull"}</p>
                <p className="text-[14px] text-[#4B5B53]">
                  {vehicle?.trim ?? "Comfort 38 kWh"} · {etb(price)}
                </p>
              </div>

              <Field label={`${t("apply_down")} · ${etb(down)}`} htmlFor="apply-down" hint={t("apply_down_hint")}>
                <input
                  id="apply-down"
                  type="range"
                  min={minDown}
                  max={Math.round(price * 0.8)}
                  step={25000}
                  value={down}
                  onChange={(e) => setDown(Number(e.target.value))}
                  className="w-full accent-[#0B3D2E]"
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t("apply_term")} htmlFor="apply-term">
                  <Select id="apply-term" value={term} onChange={(e) => setTerm(Number(e.target.value))}>
                    {LOAN_TERMS.map((months) => (
                      <option key={months} value={months}>
                        {months} {t("common_months")}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={t("apply_bank")} htmlFor="apply-bank">
                  <Select id="apply-bank" value={bank} onChange={(e) => setBank(e.target.value)}>
                    {BANKS.map((key) => (
                      <option key={key} value={key}>
                        {t(key)}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <div className="flex justify-end">
                <Button type="button" onClick={() => setStep(2)}>
                  {t("common_next")}
                </Button>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="grid gap-5">
              <Field label={t("apply_job")} htmlFor="apply-job">
                <Input id="apply-job" value={job} onChange={(e) => setJob(e.target.value)} />
              </Field>
              <Field label={t("apply_income")} htmlFor="apply-income">
                <Input
                  id="apply-income"
                  inputMode="numeric"
                  value={income}
                  onChange={(e) => setIncome(e.target.value.replace(/\D/g, ""))}
                />
              </Field>
              <div className="flex flex-wrap justify-between gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>
                  {t("common_back")}
                </Button>
                <Button type="button" onClick={() => setStep(3)}>
                  {t("common_next")}
                </Button>
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="grid gap-5">
              <p className="text-[15px] font-semibold text-ink">{t("apply_docs")}</p>
              <p className="text-[14px] leading-relaxed text-[#5F6E66]">{t("apply_docs_hint")}</p>
              <FileField
                label={`${t("apply_docs")} 1`}
                value={docs[0]}
                onChange={(v) => setDocs((prev) => [v, prev[1]])}
              />
              <FileField
                label={`${t("apply_docs")} 2`}
                value={docs[1]}
                onChange={(v) => setDocs((prev) => [prev[0], v])}
              />
              <div>
                <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#5F6E66]">{t("apply_summary")}</p>
                <dl className="mt-2 grid gap-2 text-[15px]">
                  <div className="flex justify-between gap-4 border-b border-[#EDF0EA] pb-1.5">
                    <dt className="text-[#4B5B53]">{t("apply_down")}</dt>
                    <dd className="font-semibold text-ink">{etb(down)}</dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#EDF0EA] pb-1.5">
                    <dt className="text-[#4B5B53]">{t("apply_term")}</dt>
                    <dd className="font-semibold text-ink">
                      {term} {t("common_months")}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#EDF0EA] pb-1.5">
                    <dt className="text-[#4B5B53]">{t("apply_bank")}</dt>
                    <dd className="font-semibold text-ink">{t(bank)}</dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#EDF0EA] pb-1.5">
                    <dt className="text-[#4B5B53]">{t("apply_loan_preview")}</dt>
                    <dd className="font-semibold text-deep">{etb(monthly)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#4B5B53]">{t("apply_docs")}</dt>
                    <dd className="font-semibold text-ink">{docs.filter(Boolean).length}</dd>
                  </div>
                </dl>
              </div>
              <div className="flex flex-wrap justify-between gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(2)}>
                  {t("common_back")}
                </Button>
                <Button type="button" onClick={submit}>
                  {t("apply_submit")}
                </Button>
              </div>
            </div>
          ) : null}
        </Card>

        <Card className="bg-[#FBFCFA]">
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{t("calc_title")}</p>
          <dl className="mt-3 grid gap-2 text-[15px]">
            <div className="flex justify-between gap-3">
              <dt className="text-[#4B5B53]">{t("common_price")}</dt>
              <dd className="font-semibold text-ink">{etb(price)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[#4B5B53]">{t("calc_down")}</dt>
              <dd className="font-semibold text-ink">{etb(down)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[#4B5B53]">{t("calc_loan_amount")}</dt>
              <dd className="font-semibold text-ink">{etb(loanAmount)}</dd>
            </div>
            <div className="flex justify-between gap-3 rounded-lg bg-gold px-3 py-2 text-[#1B1602]">
              <dt className="font-bold">{t("calc_monthly")}</dt>
              <dd className="font-extrabold">{etb(monthly)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-[13px] leading-relaxed text-[#5F6E66]">{t("calc_note")}</p>
          <p className="mt-4 border-t border-[#E1E6DE] pt-3 text-[13px] leading-relaxed text-[#5F6E66]">{t("veh_delivery_body")}</p>
        </Card>
      </div>
    </div>
  );
}
