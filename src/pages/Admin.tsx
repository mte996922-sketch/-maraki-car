import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, CheckCircle, MagnifyingGlass, X } from "@phosphor-icons/react";
import { Button, Card, Empty, Field, Input, Link, Select, StatusChip, Textarea } from "../components/AppUI";
import { BANKS, LOAN_TERMS } from "../data/vehicle";
import { useI18n } from "../i18n";
import { AuditPanel, FinancePanel, VehiclesPanel } from "./AdminOps";
import {
  adminApplications,
  adminContracts,
  adminPayments,
  adminUsers,
  contractForApplication,
  createContract,
  getVehicle,
  isAdmin,
  saveAdminNote,
  updateApplicationStatus,
  useDB,
  userById,
} from "../store";

type Tab = "customers" | "apps" | "contracts" | "vehicles" | "finance" | "audit";

export default function Admin() {
  const { t, etb, date } = useI18n();
  const db = useDB();
  const allowed = isAdmin(db);
  const vehicle = getVehicle(db);
  const customers = adminUsers(db);
  const applications = adminApplications(db);
  const contracts = adminContracts(db);
  const payments = adminPayments(db);
  const revenue = payments.reduce((sum, payment) => sum + payment.amount, 0);

  const [tab, setTab] = useState<Tab>("apps");
  const [query, setQuery] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [creating, setCreating] = useState<{ appId: string; price: string; down: string; term: string } | null>(null);

  if (!allowed) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <Card>
          <h1 className="text-[26px] font-extrabold text-ink">{t("admin_denied_title")}</h1>
          <p className="mt-2 text-[16px] leading-relaxed text-[#4B5B53]">{t("admin_denied_body")}</p>
          <Link href="#/auth" className="mt-4 inline-flex items-center gap-2 text-[15px] font-bold text-deep hover:underline">
            {t("nav_login")}
            <ArrowRight size={16} weight="bold" />
          </Link>
        </Card>
      </div>
    );
  }

  const filtered = customers.filter((customer) => {
    const haystack = `${customer.fullName} ${customer.phone} ${customer.email} ${customer.nationalId}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  });

  const tabs: { key: Tab; label: string }[] = [
    { key: "customers", label: t("admin_tab_customers") },
    { key: "apps", label: t("admin_tab_apps") },
    { key: "contracts", label: t("admin_tab_contracts") },
    { key: "vehicles", label: t("admin_tab_vehicles") },
    { key: "finance", label: t("admin_tab_finance") },
    { key: "audit", label: t("admin_audit_title") },
  ];

  const stats = [
    { label: t("admin_count_customers"), value: String(customers.length) },
    { label: t("admin_count_apps"), value: String(applications.length) },
    { label: t("admin_count_contracts"), value: String(contracts.length) },
    { label: t("admin_revenue"), value: etb(revenue) },
  ];

  return (
    <div className="bg-canvas">
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
        <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{t("role_admin")}</p>
        <h1 className="mt-2 text-[32px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-[40px]">
          {t("admin_title")}
        </h1>
        <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-[#4B5B53]">{t("admin_sub")}</p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-[#E1E6DE] bg-white p-4 shadow-[0_1px_2px_rgba(16,32,26,0.05)]">
              <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#5F6E66]">{stat.label}</p>
              <p className="mt-1 text-[22px] font-extrabold text-ink">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
          {tabs.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`shrink-0 rounded-full border px-4 py-2 text-[14px] font-bold transition ${
                tab === item.key
                  ? "border-deep bg-deep text-white"
                  : "border-[#DDE5D9] bg-white text-[#33443C] hover:border-deep hover:text-deep"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-4">
          {tab === "customers" ? (
            <Card>
              <Field label={t("admin_col_customer")} htmlFor="adm-search">
                <div className="relative">
                  <MagnifyingGlass
                    size={17}
                    weight="bold"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6C7A72]"
                  />
                  <Input
                    id="adm-search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t("admin_search_ph")}
                    className="pl-9"
                  />
                </div>
              </Field>
              {filtered.length === 0 ? (
                <div className="mt-4">
                  <Empty title={t("admin_customers_empty")} />
                </div>
              ) : (
                <ul className="mt-4 grid gap-3 lg:grid-cols-2">
                  {filtered.map((customer) => {
                    const docs = [customer.idFrontDataUrl, customer.idBackDataUrl, customer.avatarDataUrl].filter(
                      (url): url is string => Boolean(url),
                    );
                    return (
                      <li key={customer.id} className="rounded-xl border border-[#E1E6DE] bg-[#FBFCFA] p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[16px] font-bold text-ink">{customer.fullName}</p>
                            <a href={`tel:${customer.phone}`} className="text-[14px] font-semibold text-deep hover:underline">
                              {customer.phone}
                            </a>
                          </div>
                          <span className="rounded-full border border-deep/25 bg-white px-2.5 py-1 text-[13px] font-bold text-deep">
                            {customer.role === "super_admin" ? t("role_admin") : t("role_customer")}
                          </span>
                        </div>
                        <dl className="mt-3 grid gap-1.5 text-[14px]">
                          <div className="flex justify-between gap-3">
                            <dt className="text-[#5F6E66]">{t("admin_national_id")}</dt>
                            <dd className="font-mono font-semibold text-ink">{customer.nationalId}</dd>
                          </div>
                          <div className="flex justify-between gap-3">
                            <dt className="text-[#5F6E66]">{t("admin_address")}</dt>
                            <dd className="text-right font-semibold text-ink">{customer.address}</dd>
                          </div>
                          <div className="flex justify-between gap-3">
                            <dt className="text-[#5F6E66]">{t("admin_job")}</dt>
                            <dd className="font-semibold text-ink">{customer.job || "—"}</dd>
                          </div>
                          <div className="flex justify-between gap-3">
                            <dt className="text-[#5F6E66]">{t("admin_income")}</dt>
                            <dd className="font-semibold text-ink">
                              {customer.monthlyIncome ? etb(customer.monthlyIncome) : "—"}
                            </dd>
                          </div>
                        </dl>
                        <div className="mt-3">
                          <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#5F6E66]">
                            {t("admin_documents")}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {docs.length === 0 ? (
                              <p className="text-[14px] text-[#6C7A72]">{t("admin_docs_empty")}</p>
                            ) : (
                              docs.map((url, index) => (
                                <a
                                  key={`${customer.id}-doc-${index}`}
                                  href={url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="block h-16 w-24 overflow-hidden rounded-lg border border-[#DDE5D9] bg-white"
                                >
                                  <img
                                    src={url}
                                    alt={`${customer.fullName} ${t("admin_documents")}`}
                                    width={96}
                                    height={64}
                                    className="h-full w-full object-cover"
                                  />
                                </a>
                              ))
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          ) : null}

          {tab === "apps" ? (
            <Card>
              <h2 className="text-[19px] font-extrabold text-ink">{t("admin_tab_apps")}</h2>
              {applications.length === 0 ? (
                <div className="mt-3">
                  <Empty title={t("admin_apps_empty")} />
                </div>
              ) : (
                <ul className="mt-4 grid gap-3">
                  {applications.map((application) => {
                    const customer = userById(db, application.userId);
                    const contract = contractForApplication(db, application.id);
                    const noteValue = notes[application.id] ?? application.adminNote ?? "";
                    return (
                      <li key={application.id} className="rounded-xl border border-[#E1E6DE] bg-[#FBFCFA] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-[16px] font-bold text-ink">{customer?.fullName ?? "—"}</p>
                            <p className="text-[13px] text-[#5F6E66]">
                              {t("admin_app_of")} {application.id} · {date(application.createdAt)}
                            </p>
                          </div>
                          <StatusChip status={application.status} />
                        </div>
                        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[14px] text-[#40514A]">
                          <span>
                            {t("apply_down")}: <strong className="text-ink">{etb(application.downPayment)}</strong>
                          </span>
                          <span>
                            {t("apply_term")}: <strong className="text-ink">{application.loanTermMonths}</strong>
                          </span>
                          <span>
                            {t("apply_bank")}: <strong className="text-ink">{t(application.bank)}</strong>
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <Button
                            variant="primary"
                            type="button"
                            onClick={() => {
                              updateApplicationStatus(application.id, "approved");
                              toast.success(t("toast_status_saved"));
                            }}
                          >
                            <CheckCircle size={16} weight="bold" />
                            {t("admin_approve")}
                          </Button>
                          <Button
                            variant="outline"
                            type="button"
                            onClick={() => {
                              updateApplicationStatus(application.id, "rejected", noteValue || undefined);
                              toast.success(t("toast_status_saved"));
                            }}
                          >
                            <X size={16} weight="bold" />
                            {t("admin_reject")}
                          </Button>
                          {contract ? (
                            <Link
                              href={`#/contract/${contract.id}`}
                              className="inline-flex items-center gap-1.5 text-[15px] font-bold text-deep hover:underline"
                            >
                              {t("admin_col_contract")}
                              <ArrowRight size={15} weight="bold" />
                            </Link>
                          ) : (
                            <Button
                              variant="gold"
                              type="button"
                              onClick={() =>
                                setCreating({
                                  appId: application.id,
                                  price: String(vehicle?.price ?? 2950000),
                                  down: String(application.downPayment),
                                  term: String(application.loanTermMonths),
                                })
                              }
                            >
                              {t("admin_make_contract")}
                            </Button>
                          )}
                        </div>

                        <div className="mt-3">
                          <Field label={t("admin_save_note")} htmlFor={`note-${application.id}`}>
                            <Textarea
                              id={`note-${application.id}`}
                              rows={2}
                              value={noteValue}
                              placeholder={t("admin_note_ph")}
                              onChange={(e) => setNotes((prev) => ({ ...prev, [application.id]: e.target.value }))}
                            />
                          </Field>
                          <div className="mt-2">
                            <Button
                              variant="outline"
                              type="button"
                              onClick={() => {
                                saveAdminNote(application.id, noteValue);
                                toast.success(t("toast_saved"));
                              }}
                            >
                              {t("admin_save_note")}
                            </Button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          ) : null}

          {tab === "contracts" ? (
            <Card>
              <h2 className="text-[19px] font-extrabold text-ink">{t("admin_tab_contracts")}</h2>
              {contracts.length === 0 ? (
                <div className="mt-3">
                  <Empty title={t("admin_contracts_empty")} />
                </div>
              ) : (
                <ul className="mt-4 grid gap-2">
                  {contracts.map((contract) => {
                    const customer = userById(db, contract.userId);
                    return (
                      <li
                        key={contract.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E1E6DE] bg-[#FBFCFA] px-4 py-3"
                      >
                        <div>
                          <p className="text-[15px] font-bold text-ink">
                            {contract.id} · {customer?.fullName ?? "—"}
                          </p>
                          <p className="text-[13px] text-[#5F6E66]">
                            {etb(contract.price)} · {t("admin_col_date")}: {date(contract.contractDate)} →{" "}
                            {date(contract.dueDate)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="rounded-full border border-deep/25 bg-white px-2.5 py-1 text-[13px] font-bold text-deep">
                            {contract.status === "fully_signed" ? t("contract_fully_signed") : t("contract_pending")}
                          </span>
                          <Link href={`#/contract/${contract.id}`} className="text-[15px] font-bold text-deep hover:underline">
                            {t("common_view")}
                          </Link>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          ) : null}

          {tab === "vehicles" ? <VehiclesPanel /> : null}
          {tab === "finance" ? <FinancePanel /> : null}
          {tab === "audit" ? <AuditPanel /> : null}
        </div>
      </div>

      {creating ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-4 sm:items-center">
          <div className="w-full max-w-lg rounded-2xl border border-[#DDE5D9] bg-white p-5 shadow-xl">
            <h2 className="text-[20px] font-extrabold text-ink">{t("admin_create_contract")}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <Field label={t("admin_contract_price")} htmlFor="ct-price">
                <Input
                  id="ct-price"
                  inputMode="numeric"
                  value={creating.price}
                  onChange={(e) => setCreating({ ...creating, price: e.target.value.replace(/\D/g, "") })}
                />
              </Field>
              <Field label={t("admin_contract_down")} htmlFor="ct-down">
                <Input
                  id="ct-down"
                  inputMode="numeric"
                  value={creating.down}
                  onChange={(e) => setCreating({ ...creating, down: e.target.value.replace(/\D/g, "") })}
                />
              </Field>
              <Field label={t("admin_contract_term")} htmlFor="ct-term">
                <Select
                  id="ct-term"
                  value={creating.term}
                  onChange={(e) => setCreating({ ...creating, term: e.target.value })}
                >
                  {LOAN_TERMS.map((term) => (
                    <option key={term} value={term}>
                      {term} {t("common_months")}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <p className="mt-3 text-[13px] text-[#5F6E66]">{BANKS.slice(0, 5).map((bank) => t(bank)).join(" · ")}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={() => {
                  const price = Number(creating.price);
                  const down = Number(creating.down);
                  const term = Number(creating.term);
                  if (!price || !down || down >= price) {
                    toast.error(t("toast_fill_fields"));
                    return;
                  }
                  const contractId = createContract(creating.appId, { price, downPayment: down, loanTermMonths: term });
                  if (!contractId) {
                    toast.error(t("toast_error"));
                    return;
                  }
                  toast.success(t("toast_contract_created"));
                  setCreating(null);
                  window.location.hash = `#/contract/${contractId}`;
                }}
              >
                {t("admin_create_contract")}
              </Button>
              <Button variant="ghost" type="button" onClick={() => setCreating(null)}>
                {t("common_cancel")}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
