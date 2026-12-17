import { useState } from "react";
import { toast } from "sonner";
import { Check, ArrowRight, FileText, Truck, UserCircle, Coins, Bell } from "@phosphor-icons/react";
import { Button, Card, DeliveryTimeline, Empty, Field, Input, Link, Select, StatusChip } from "../components/AppUI";
import { BANKS } from "../data/vehicle";
import { useI18n } from "../i18n";
import {
  applicationsFor,
  contractsFor,
  daysLeft,
  getVehicle,
  markAllNotificationsRead,
  notificationsFor,
  paymentsFor,
  setUserLang,
  updateProfile,
  useCurrentUser,
  useDB,
  type Lang,
} from "../store";

type Tab = "profile" | "apps" | "contracts" | "delivery" | "payments" | "notifs";

export default function Dashboard() {
  const { t, etb, date } = useI18n();
  const db = useDB();
  const user = useCurrentUser();
  const vehicle = getVehicle(db);
  const [tab, setTab] = useState<Tab>("apps");
  const [profile, setProfile] = useState({
    fullName: user?.fullName ?? "",
    email: user?.email ?? "",
    address: user?.address ?? "",
    job: user?.job ?? "",
    income: user?.monthlyIncome ? String(user.monthlyIncome) : "",
  });

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <Card>
          <h1 className="text-[26px] font-extrabold text-ink">{t("dash_title")}</h1>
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

  const apps = applicationsFor(db, user.id);
  const contracts = contractsFor(db, user.id);
  const payments = paymentsFor(db, user.id);
  const notifs = notificationsFor(db, user.id);
  const paidTotal = payments.reduce((sum, p) => sum + p.amount, 0);
  const contractTotal = contracts.reduce((sum, c) => sum + c.price, 0);
  const balance = Math.max(contractTotal - paidTotal, 0);

  const saveProfile = () => {
    if (!profile.fullName.trim()) {
      toast.error(t("toast_fill_fields"));
      return;
    }
    updateProfile(user.id, {
      fullName: profile.fullName,
      email: profile.email,
      address: profile.address,
      job: profile.job,
      monthlyIncome: profile.income ? Number(profile.income) : undefined,
    });
    toast.success(t("toast_profile_saved"));
  };

  const tabs: { key: Tab; label: string; icon: typeof Check }[] = [
    { key: "apps", label: t("dash_tab_apps"), icon: FileText },
    { key: "contracts", label: t("dash_tab_contracts"), icon: Check },
    { key: "delivery", label: t("dash_tab_delivery"), icon: Truck },
    { key: "payments", label: t("dash_tab_payments"), icon: Coins },
    { key: "notifs", label: t("dash_tab_notifs"), icon: Bell },
    { key: "profile", label: t("dash_tab_profile"), icon: UserCircle },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{t("dash_title")}</p>
          <h1 className="mt-2 text-[30px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-[36px]">
            {t("dash_hello", { name: user.fullName })}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-[15px] text-[#4B5B53]">
            <span>{user.phone}</span>
            <span className="text-[#B6C0B7]">·</span>
            <span>{user.role === "super_admin" ? t("role_admin") : t("role_customer")}</span>
            <span className={`rounded-full border px-2.5 py-0.5 text-[13px] font-semibold ${user.verified ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
              {user.verified ? t("dash_verified") : t("dash_unverified")}
            </span>
          </p>
        </div>
        <Link
          href="#/apply"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold px-5 text-[15px] font-bold text-[#1B1602] transition hover:bg-[#d8b12f]"
        >
          {t("dash_apply_new")}
          <ArrowRight size={17} weight="bold" />
        </Link>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Card className="bg-[#FBFCFA]">
          <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#5F6E66]">{t("dash_paid_total")}</p>
          <p className="mt-1 text-[24px] font-extrabold text-ink">{etb(paidTotal)}</p>
        </Card>
        <Card className="bg-[#FBFCFA]">
          <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#5F6E66]">{t("dash_balance")}</p>
          <p className="mt-1 text-[24px] font-extrabold text-deep">{etb(balance)}</p>
        </Card>
        <Card className="bg-[#FBFCFA]">
          <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#5F6E66]">{t("veh_delivery_title")}</p>
          <p className="mt-1 text-[24px] font-extrabold text-ink">
            {contracts[0] ? `${Math.max(daysLeft(contracts[0].dueDate), 0)} ${t("timeline_day")}` : "—"}
          </p>
        </Card>
      </div>

      <nav className="mt-6 flex flex-wrap gap-2">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-[14px] font-bold transition ${
                active ? "border-deep bg-deep text-white" : "border-[#D6DCD4] bg-white text-[#40514A] hover:border-deep"
              }`}
            >
              <Icon size={17} weight="bold" />
              {item.label}
              {item.key === "notifs" && notifs.some((n) => !n.read) ? (
                <span className="ml-1 rounded-full bg-gold px-1.5 text-[12px] font-extrabold text-[#1B1602]">
                  {notifs.filter((n) => !n.read).length}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="mt-5">
        {tab === "apps" ? (
          apps.length === 0 ? (
            <Empty title={t("dash_apps_empty")} action={<Link href="#/apply" className="text-[15px] font-bold text-deep hover:underline">{t("dash_apply_new")}</Link>} />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {apps.map((app) => (
                <Card key={app.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[17px] font-extrabold text-ink">{vehicle?.model ?? "BYD Seagull"}</p>
                    <StatusChip status={app.status} />
                  </div>
                  <dl className="mt-3 grid gap-1.5 text-[15px]">
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#4B5B53]">{t("dash_app_date")}</dt>
                      <dd className="font-semibold text-ink">{date(app.createdAt)}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#4B5B53]">{t("apply_down")}</dt>
                      <dd className="font-semibold text-ink">{etb(app.downPayment)}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#4B5B53]">{t("apply_term")}</dt>
                      <dd className="font-semibold text-ink">
                        {app.loanTermMonths} {t("common_months")}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#4B5B53]">{t("apply_bank")}</dt>
                      <dd className="font-semibold text-ink">{t(app.bank)}</dd>
                    </div>
                  </dl>
                  {app.adminNote ? (
                    <p className="mt-3 rounded-xl border border-[#E1E6DE] bg-[#FBFCFA] p-3 text-[14px] leading-relaxed text-[#40514A]">
                      {t("common_notes")}: {app.adminNote}
                    </p>
                  ) : null}
                </Card>
              ))}
            </div>
          )
        ) : null}

        {tab === "contracts" ? (
          contracts.length === 0 ? (
            <Empty title={t("dash_contracts_empty")} />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {contracts.map((contract) => (
                <Card key={contract.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-[13px] uppercase tracking-[0.08em] text-[#5F6E66]">
                      {t("contract_no")}: {contract.id}
                    </p>
                    <span className={`rounded-full border px-3 py-1 text-[13px] font-semibold ${contract.status === "fully_signed" ? "border-deep bg-deep text-white" : "border-gold/50 bg-[#FBF5DF] text-[#6B5410]"}`}>
                      {contract.status === "fully_signed" ? t("contract_fully_signed") : t("contract_pending")}
                    </span>
                  </div>
                  <dl className="mt-3 grid gap-1.5 text-[15px]">
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#4B5B53]">{t("common_price")}</dt>
                      <dd className="font-semibold text-ink">{etb(contract.price)}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#4B5B53]">{t("calc_monthly")}</dt>
                      <dd className="font-semibold text-ink">{etb(contract.monthly)}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#4B5B53]">{t("timeline_due")}</dt>
                      <dd className="font-semibold text-ink">{date(contract.dueDate)}</dd>
                    </div>
                  </dl>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link
                      href={`#/contract/${contract.id}`}
                      className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-deep px-4 text-[14px] font-bold text-white transition hover:bg-[#0f5138]"
                    >
                      {contract.customerSignature ? t("dash_view_contract") : t("dash_sign_contract")}
                      <ArrowRight size={16} weight="bold" />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )
        ) : null}

        {tab === "delivery" ? (
          contracts.length === 0 ? (
            <Empty title={t("dash_no_delivery")} />
          ) : (
            <div className="grid gap-4">
              {contracts.map((contract) => {
                const app = apps.find((a) => a.id === contract.applicationId);
                return (
                  <DeliveryTimeline
                    key={contract.id}
                    status={app?.status ?? "contract_signed"}
                    contractDate={contract.contractDate}
                    dueDate={contract.dueDate}
                  />
                );
              })}
            </div>
          )
        ) : null}

        {tab === "payments" ? (
          payments.length === 0 ? (
            <Empty title={t("dash_payments_empty")} />
          ) : (
            <Card className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-[15px]">
                <thead>
                  <tr className="text-left text-[13px] uppercase tracking-[0.08em] text-[#5F6E66]">
                    <th className="pb-2">{t("dash_type_col")}</th>
                    <th className="pb-2">{t("dash_amount_col")}</th>
                    <th className="pb-2">{t("dash_date_col")}</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id} className="border-t border-[#EDF0EA]">
                      <td className="py-2.5 pr-3 font-semibold text-ink">
                        {payment.type === "down" ? t("pay_down") : payment.type === "installment" ? t("pay_installment") : t("pay_final")}
                      </td>
                      <td className="py-2.5 pr-3 text-[#40514A]">{etb(payment.amount)}</td>
                      <td className="py-2.5 text-[#4B5B53]">{date(payment.date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )
        ) : null}

        {tab === "notifs" ? (
          <div>
            <div className="mb-3 flex justify-end">
              <Button variant="outline" type="button" onClick={() => markAllNotificationsRead(user.id)}>
                {t("dash_mark_all_read")}
              </Button>
            </div>
            {notifs.length === 0 ? (
              <Empty title={t("dash_notifs_empty")} />
            ) : (
              <ul className="grid gap-3">
                {notifs.map((notif) => (
                  <li
                    key={notif.id}
                    className={`rounded-2xl border p-4 text-[15px] leading-relaxed ${notif.read ? "border-[#E1E6DE] bg-white text-[#4B5B53]" : "border-gold/50 bg-[#FBF5DF] text-[#4A3A08]"}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p>{t(notif.key, notif.params)}</p>
                      <span className="shrink-0 text-[13px] text-[#7A887F]">{date(notif.createdAt)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}

        {tab === "profile" ? (
          <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <Card>
              <h2 className="text-[20px] font-extrabold text-ink">{t("dash_profile_edit")}</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label={t("f_fullname")} htmlFor="dash-name">
                  <Input id="dash-name" value={profile.fullName} onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))} />
                </Field>
                <Field label={t("f_email")} htmlFor="dash-email">
                  <Input id="dash-email" type="email" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} />
                </Field>
                <Field label={t("f_job")} htmlFor="dash-job">
                  <Input id="dash-job" value={profile.job} onChange={(e) => setProfile((p) => ({ ...p, job: e.target.value }))} />
                </Field>
                <Field label={t("f_income")} htmlFor="dash-income">
                  <Input
                    id="dash-income"
                    inputMode="numeric"
                    value={profile.income}
                    onChange={(e) => setProfile((p) => ({ ...p, income: e.target.value.replace(/\D/g, "") }))}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label={t("f_address")} htmlFor="dash-address">
                    <Input id="dash-address" value={profile.address} onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))} />
                  </Field>
                </div>
                <Field label={t("dash_lang_pref")} htmlFor="dash-lang">
                  <Select
                    id="dash-lang"
                    value={user.lang}
                    onChange={(e) => {
                      setUserLang(user.id, e.target.value as Lang);
                      toast.success(t("toast_lang_saved"));
                    }}
                  >
                    <option value="am">አማርኛ</option>
                    <option value="en">English</option>
                  </Select>
                </Field>
              </div>
              <div className="mt-4">
                <Button type="button" onClick={saveProfile}>
                  {t("common_save")}
                </Button>
              </div>
            </Card>

            <div className="grid gap-4">
              <Card className="bg-[#FBFCFA]">
                <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-gold">{t("dash_support_title")}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-[#4B5B53]">{t("dash_support_body")}</p>
                <a
                  href="tel:0952867007"
                  className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#D6DCD4] bg-white px-4 text-[14px] font-bold text-deep transition hover:border-deep"
                >
                  {t("home_contact_call")} · {t("footer_phone")}
                </a>
              </Card>
              <Card className="bg-[#FBFCFA]">
                <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-gold">{t("apply_bank")}</p>
                <ul className="mt-2 grid gap-1 text-[15px] text-[#40514A]">
                  {BANKS.slice(0, 3).map((bank) => (
                    <li key={bank}>{t(bank)}</li>
                  ))}
                </ul>
              </Card>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}