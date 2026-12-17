import { useState } from "react";
import { toast } from "sonner";
import { CaretDown, Coins, Truck } from "@phosphor-icons/react";
import { Button, Card, Empty, Field, Input, Select, StatusChip } from "../components/AppUI";
import { useI18n } from "../i18n";
import {
  adminApplications,
  adminContracts,
  adminPayments,
  adminUsers,
  getVehicle,
  recordPayment,
  sendDelayNotice,
  updateApplicationStatus,
  updateVehicle,
  userById,
  useDB,
  type ApplicationStatus,
  type Payment,
} from "../store";

const NEXT_STAGES: ApplicationStatus[] = [
  "approved",
  "contract_ready",
  "contract_signed",
  "vehicle_processing",
  "shipped",
  "delivered",
];

export function VehiclesPanel() {
  const { t, date } = useI18n();
  const db = useDB();
  const vehicle = getVehicle(db);
  const apps = adminApplications(db);
  const [price, setPrice] = useState(vehicle ? String(vehicle.price) : "");
  const [stock, setStock] = useState(vehicle ? String(vehicle.stock) : "");
  const [delayDays, setDelayDays] = useState("7");

  const saveVehicle = () => {
    const nextPrice = Number(price);
    const nextStock = Number(stock);
    if (!nextPrice || Number.isNaN(nextStock)) {
      toast.error(t("toast_fill_fields"));
      return;
    }
    updateVehicle({ price: nextPrice, stock: nextStock });
    toast.success(t("toast_saved"));
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
      <Card>
        <h2 className="text-[19px] font-extrabold text-ink">{t("admin_vehicle_save")}</h2>
        <p className="mt-1 text-[14px] text-[#4B5B53]">
          {vehicle ? `${vehicle.model} ${vehicle.trim}` : "BYD Seagull"} · {t("spec_battery")} {vehicle?.batteryKwh ?? 38} kWh
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label={t("admin_vehicle_price")} htmlFor="adm-price">
            <Input
              id="adm-price"
              inputMode="numeric"
              value={price}
              onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))}
            />
          </Field>
          <Field label={t("admin_vehicle_stock")} htmlFor="adm-stock">
            <Input
              id="adm-stock"
              inputMode="numeric"
              value={stock}
              onChange={(e) => setStock(e.target.value.replace(/\D/g, ""))}
            />
          </Field>
        </div>
        <div className="mt-4">
          <Button type="button" onClick={saveVehicle}>
            {t("admin_vehicle_save")}
          </Button>
        </div>
      </Card>

      <Card>
        <h2 className="flex items-center gap-2 text-[19px] font-extrabold text-ink">
          <Truck size={19} weight="bold" className="text-deep" />
          {t("admin_delivery_update")}
        </h2>
        {apps.length === 0 ? (
          <div className="mt-3">
            <Empty title={t("admin_apps_empty")} />
          </div>
        ) : (
          <ul className="mt-4 grid gap-3">
            {apps.map((application) => {
              const customer = userById(db, application.userId);
              return (
                <li key={application.id} className="rounded-xl border border-[#E1E6DE] bg-[#FBFCFA] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[15px] font-bold text-ink">{customer?.fullName ?? "—"}</p>
                      <p className="text-[13px] text-[#5F6E66]">
                        {t("admin_col_applied")}: {date(application.createdAt)}
                      </p>
                    </div>
                    <StatusChip status={application.status} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Select
                      aria-label={t("admin_delivery_update")}
                      value={application.status}
                      onChange={(e) => {
                        updateApplicationStatus(application.id, e.target.value as ApplicationStatus);
                        toast.success(t("toast_status_saved"));
                      }}
                      className="max-w-[220px]"
                    >
                      {NEXT_STAGES.map((stage) => (
                        <option key={stage} value={stage}>
                          {t(`status_${stage}`)}
                        </option>
                      ))}
                      <option value="rejected">{t("status_rejected")}</option>
                    </Select>
                    {application.status === "shipped" ? (
                      <Button
                        variant="gold"
                        type="button"
                        onClick={() => {
                          if (window.confirm(t("admin_delivered_confirm"))) {
                            updateApplicationStatus(application.id, "delivered");
                            toast.success(t("toast_delivered_confirm"));
                          }
                        }}
                      >
                        {t("admin_confirm_delivery")}
                      </Button>
                    ) : null}
                  </div>
                  <div className="mt-2 flex flex-wrap items-end gap-2">
                    <div className="w-[110px]">
                      <Field label={t("timeline_day")} htmlFor={`delay-${application.id}`}>
                        <Input
                          id={`delay-${application.id}`}
                          inputMode="numeric"
                          value={delayDays}
                          onChange={(e) => setDelayDays(e.target.value.replace(/\D/g, ""))}
                        />
                      </Field>
                    </div>
                    <Button
                      variant="outline"
                      type="button"
                      onClick={() => {
                        const days = Number(delayDays);
                        if (!days) {
                          toast.error(t("toast_fill_fields"));
                          return;
                        }
                        sendDelayNotice(application.id, days);
                        toast.success(t("toast_delay_sent"));
                      }}
                    >
                      {t("admin_delay_notice")}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}

export function FinancePanel() {
  const { t, etb, date } = useI18n();
  const db = useDB();
  const users = adminUsers(db);
  const [userId, setUserId] = useState(users[0]?.id ?? "");
  const [contractId, setContractId] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<Payment["type"]>("installment");

  const contracts = adminContracts(db).filter((contract) => contract.userId === userId);
  const payments = adminPayments(db);
  const total = payments.reduce((sum, payment) => sum + payment.amount, 0);

  const submit = () => {
    const value = Number(amount);
    if (!userId || !contractId || !value) {
      toast.error(t("toast_fill_fields"));
      return;
    }
    if (recordPayment({ userId, contractId, amount: value, type })) {
      toast.success(t("toast_payment_saved"));
      setAmount("");
    } else {
      toast.error(t("toast_error"));
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
      <Card>
        <h2 className="flex items-center gap-2 text-[19px] font-extrabold text-ink">
          <Coins size={19} weight="bold" className="text-deep" />
          {t("admin_record_payment")}
        </h2>
        <div className="mt-4 grid gap-3">
          <Field label={t("admin_payment_user")} htmlFor="fin-user">
            <Select
              id="fin-user"
              value={userId}
              onChange={(e) => {
                setUserId(e.target.value);
                setContractId("");
              }}
            >
              {users.length === 0 ? <option value="">{t("admin_customers_empty")}</option> : null}
              {users.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.fullName} · {customer.phone}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("admin_payment_contract")} htmlFor="fin-contract">
            <Select id="fin-contract" value={contractId} onChange={(e) => setContractId(e.target.value)}>
              <option value="">{t("common_none")}</option>
              {contracts.map((contract) => (
                <option key={contract.id} value={contract.id}>
                  {contract.id} · {etb(contract.price)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("admin_payment_amount")} htmlFor="fin-amount">
            <Input
              id="fin-amount"
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
            />
          </Field>
          <Field label={t("admin_payment_type")} htmlFor="fin-type">
            <Select id="fin-type" value={type} onChange={(e) => setType(e.target.value as Payment["type"])}>
              <option value="down">{t("pay_down")}</option>
              <option value="installment">{t("pay_installment")}</option>
              <option value="final">{t("pay_final")}</option>
            </Select>
          </Field>
          <div>
            <Button type="button" onClick={submit}>
              {t("admin_record_payment")}
            </Button>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[19px] font-extrabold text-ink">{t("admin_revenue")}</h2>
          <p className="text-[20px] font-extrabold text-deep">{etb(total)}</p>
        </div>
        {payments.length === 0 ? (
          <div className="mt-3">
            <Empty title={t("admin_payments_empty")} />
          </div>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-[15px]">
              <thead>
                <tr className="text-left text-[13px] uppercase tracking-[0.08em] text-[#5F6E66]">
                  <th className="pb-2">{t("admin_col_customer")}</th>
                  <th className="pb-2">{t("admin_col_type")}</th>
                  <th className="pb-2">{t("admin_col_amount")}</th>
                  <th className="pb-2">{t("admin_col_date")}</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => {
                  const customer = userById(db, payment.userId);
                  return (
                    <tr key={payment.id} className="border-t border-[#EDF0EA]">
                      <td className="py-2.5 pr-3 font-semibold text-ink">{customer?.fullName ?? "—"}</td>
                      <td className="py-2.5 pr-3 text-[#40514A]">
                        {payment.type === "down" ? t("pay_down") : payment.type === "installment" ? t("pay_installment") : t("pay_final")}
                      </td>
                      <td className="py-2.5 pr-3 text-[#40514A]">{etb(payment.amount)}</td>
                      <td className="py-2.5 text-[#4B5B53]">{date(payment.date)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

export function AuditPanel() {
  const { t, date } = useI18n();
  const db = useDB();
  return (
    <Card>
      <h2 className="flex items-center gap-2 text-[19px] font-extrabold text-ink">
        <CaretDown size={18} weight="bold" className="text-deep" />
        {t("admin_audit_title")}
      </h2>
      <ul className="mt-3 grid gap-2">
        {db.audit.slice(0, 20).map((entry) => (
          <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E1E6DE] bg-[#FBFCFA] px-3 py-2 text-[14px]">
            <span className="font-semibold text-ink">{entry.action}</span>
            <span className="text-[#4B5B53]">
              {entry.actor} · {date(entry.at)}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
