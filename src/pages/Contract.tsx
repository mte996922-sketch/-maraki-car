import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, CheckCircle, Printer, SealCheck } from "@phosphor-icons/react";
import { Button, Card, DeliveryTimeline, Empty, Field, Input, Link, SignaturePad } from "../components/AppUI";
import { contractClauses } from "../data/vehicle";
import { useI18n } from "../i18n";
import {
  applicationById,
  contractById,
  daysLeft,
  getVehicle,
  isAdmin,
  sendOtp,
  signContractAsAdmin,
  signContractAsCustomer,
  useCurrentUser,
  useDB,
  userById,
  verifyOtp,
} from "../store";

export default function ContractPage({ id }: { id: string }) {
  const { t, etb, date, lang } = useI18n();
  const db = useDB();
  const user = useCurrentUser();
  const contract = contractById(db, id);
  const buyer = contract ? userById(db, contract.userId) : undefined;
  const application = contract ? applicationById(db, contract.applicationId) : undefined;
  const vehicle = getVehicle(db);
  const adminMode = isAdmin(db);

  const [accept, setAccept] = useState(false);
  const [code, setCode] = useState("");
  const [verified, setVerified] = useState(Boolean(contract?.customerSignature));
  const [signature, setSignature] = useState<string | null>(null);
  const [adminCode, setAdminCode] = useState("");
  const [adminVerified, setAdminVerified] = useState(Boolean(contract?.adminSignature));
  const [adminSignature, setAdminSignature] = useState<string | null>(null);

  const clauses = useMemo(() => {
    if (!contract || !buyer) return [];
    return contractClauses(lang, {
      contractNo: contract.id,
      customerName: buyer.fullName,
      customerPhone: buyer.phone,
      customerNationalId: buyer.nationalId,
      customerAddress: buyer.address,
      vehicleLabel: vehicle ? `${vehicle.model} ${vehicle.trim}` : "BYD Seagull",
      price: contract.price,
      downPayment: contract.downPayment,
      loanAmount: contract.loanAmount,
      loanTermMonths: contract.loanTermMonths,
      monthly: contract.monthly,
      bank: application?.bank ?? "bank_cbe",
      contractDate: contract.contractDate,
      dueDate: contract.dueDate,
      etb,
      date,
    });
  }, [contract, buyer, vehicle, application, lang, etb, date]);

  if (!contract || !buyer) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <Empty
          title={t("contract_not_found")}
          action={
            <Link href="#/dashboard" className="text-[15px] font-bold text-deep hover:underline">
              {t("nav_dashboard")}
            </Link>
          }
        />
      </div>
    );
  }

  const owner = user?.id === contract.userId;
  if (!owner && !adminMode) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <Empty
          title={t("contract_not_found")}
          action={
            <Link href="#/dashboard" className="text-[15px] font-bold text-deep hover:underline">
              {t("nav_dashboard")}
            </Link>
          }
        />
      </div>
    );
  }

  const customerSigned = contract.customerSignature;
  const adminSigned = contract.adminSignature;
  const fullySigned = contract.status === "fully_signed";

  const requestCode = (phone: string, forAdmin: boolean) => {
    const generated = sendOtp(phone);
    toast.success(t("toast_otp_sent", { code: generated }));
    if (forAdmin) setAdminVerified(false);
    else setVerified(false);
  };

  const confirmCode = (phone: string, entered: string, forAdmin: boolean) => {
    const ok = verifyOtp(phone, entered);
    if (!ok) {
      toast.error(t("toast_otp_invalid"));
      return;
    }
    if (forAdmin) setAdminVerified(true);
    else setVerified(true);
    toast.success(t("toast_otp_ok"));
  };

  const submitSignature = () => {
    if (!accept) {
      toast.error(t("toast_accept_terms"));
      return;
    }
    if (!verified) {
      toast.error(t("toast_otp_first"));
      return;
    }
    if (!signature) {
      toast.error(t("toast_sign_empty"));
      return;
    }
    if (signContractAsCustomer(contract.id, signature)) {
      toast.success(t("toast_contract_signed"));
      setSignature(null);
    } else {
      toast.error(t("toast_error"));
    }
  };

  const submitAdminSignature = () => {
    if (!adminVerified) {
      toast.error(t("toast_otp_first"));
      return;
    }
    if (!adminSignature) {
      toast.error(t("toast_sign_empty"));
      return;
    }
    if (signContractAsAdmin(contract.id, adminSignature)) {
      toast.success(t("toast_contract_signed"));
      setAdminSignature(null);
    } else {
      toast.error(t("toast_error"));
    }
  };

  return (
    <div className="bg-canvas">
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{t("contract_no")} · {contract.id}</p>
            <h1 className="mt-2 text-[30px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-[38px]">
              {t("contract_title")}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-[15px] text-[#4B5B53]">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-semibold ${fullySigned ? "border-deep bg-deep text-white" : "border-gold/50 bg-[#FBF5DF] text-[#6B5410]"}`}>
                {fullySigned ? <SealCheck size={15} weight="fill" /> : <span className="h-2 w-2 rounded-full bg-gold" />}
                {fullySigned ? t("contract_fully_signed") : t("contract_pending")}
              </span>
              <span>{t("contract_due_note")}: {date(contract.dueDate)}</span>
            </p>
          </div>
          <Button variant="outline" type="button" onClick={() => window.print()}>
            <Printer size={17} weight="bold" />
            {t("contract_print")}
          </Button>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
          <Card className="print-doc bg-white">
            <div className="border-b border-[#EDF0EA] pb-4">
              <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{t("brand_sub")}</p>
              <p className="mt-1 text-[22px] font-extrabold text-ink">{t("brand_name")}</p>
              <p className="mt-1 text-[14px] text-[#4B5B53]">{t("footer_address")} · {t("footer_phone")}</p>
            </div>

            <div className="mt-5 grid gap-6">
              {clauses.map((clause, index) => (
                <section key={clause.heading}>
                  <h2 className="flex items-baseline gap-2 text-[17px] font-extrabold text-ink">
                    <span className="font-mono text-[13px] font-bold text-gold">{String(index + 1).padStart(2, "0")}</span>
                    {clause.heading}
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-[16px] leading-relaxed text-[#33443C]">{clause.body}</p>
                </section>
              ))}
            </div>

            <div className="mt-8 border-t border-[#EDF0EA] pt-5">
              <h2 className="text-[17px] font-extrabold text-ink">{t("contract_signatures")}</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E1E6DE] bg-[#FBFCFA] p-4">
                  <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#5F6E66]">{t("contract_customer_sign")}</p>
                  {customerSigned ? (
                    <>
                      <img src={customerSigned.dataUrl} alt={t("contract_customer_sign")} width={320} height={100} className="mt-2 h-[70px] w-full object-contain" />
                      <p className="mt-1 text-[13px] text-[#4B5B53]">{t("contract_signed_on")}: {date(customerSigned.signedAt)}</p>
                    </>
                  ) : (
                    <p className="mt-2 text-[15px] font-semibold text-[#8C988F]">{t("contract_unsigned_badge")}</p>
                  )}
                </div>
                <div className="rounded-xl border border-[#E1E6DE] bg-[#FBFCFA] p-4">
                  <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#5F6E66]">{t("contract_admin_sign")}</p>
                  {adminSigned ? (
                    <>
                      <img src={adminSigned.dataUrl} alt={t("contract_admin_sign")} width={320} height={100} className="mt-2 h-[70px] w-full object-contain" />
                      <p className="mt-1 text-[13px] text-[#4B5B53]">{t("contract_signed_on")}: {date(adminSigned.signedAt)}</p>
                    </>
                  ) : (
                    <p className="mt-2 text-[15px] font-semibold text-[#8C988F]">{t("contract_unsigned_badge")}</p>
                  )}
                </div>
              </div>
              <p className="mt-4 rounded-xl border border-gold/40 bg-[#FBF5DF] p-3 text-[14px] leading-relaxed text-[#5C4A10]">
                {t("contract_legal_note")}
              </p>
            </div>
          </Card>

          <div className="grid gap-4 print:hidden">
            <DeliveryTimeline
              status={application?.status ?? "contract_signed"}
              contractDate={contract.contractDate}
              dueDate={contract.dueDate}
            />

            {owner && !customerSigned ? (
              <Card>
                <h2 className="text-[19px] font-extrabold text-ink">{t("contract_sign_btn")}</h2>
                <p className="mt-1 text-[14px] leading-relaxed text-[#4B5B53]">{t("contract_otp_note")}</p>

                <label className="mt-4 flex items-start gap-3 text-[15px] leading-relaxed text-[#33443C]">
                  <input
                    type="checkbox"
                    checked={accept}
                    onChange={(e) => setAccept(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-[#B9C4B7] accent-[#0B3D2E]"
                  />
                  <span>{t("contract_accept")}</span>
                </label>

                <div className="mt-4 grid gap-3">
                  <div className="flex flex-wrap items-end gap-2">
                    <div className="min-w-[140px] flex-1">
                      <Field label={t("auth_otp_label")} htmlFor="contract-otp">
                        <Input
                          id="contract-otp"
                          inputMode="numeric"
                          maxLength={6}
                          value={code}
                          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                          placeholder="000000"
                        />
                      </Field>
                    </div>
                    <Button variant="outline" type="button" onClick={() => requestCode(buyer.phone, false)}>
                      {t("contract_otp_send")}
                    </Button>
                    <Button variant="outline" type="button" onClick={() => confirmCode(buyer.phone, code, false)}>
                      {t("auth_verify")}
                    </Button>
                  </div>
                  {verified ? (
                    <p className="inline-flex items-center gap-2 text-[14px] font-bold text-deep">
                      <CheckCircle size={17} weight="fill" />
                      {t("contract_verified")}
                    </p>
                  ) : null}
                  <div>
                    <p className="mb-2 text-[14px] font-bold text-ink">{t("contract_customer_sign")}</p>
                    <SignaturePad onChange={setSignature} />
                  </div>
                  <Button variant="gold" type="button" onClick={submitSignature}>
                    <SealCheck size={17} weight="bold" />
                    {t("contract_sign_btn")}
                  </Button>
                </div>
              </Card>
            ) : null}

            {owner && customerSigned && !fullySigned ? (
              <Card className="bg-[#FBFCFA]">
                <p className="text-[15px] leading-relaxed text-[#4B5B53]">{t("contract_wait_admin")}</p>
              </Card>
            ) : null}

            {adminMode && !adminSigned ? (
              <Card>
                <h2 className="text-[19px] font-extrabold text-ink">{t("contract_admin_sign_btn")}</h2>
                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <div className="min-w-[140px] flex-1">
                    <Field label={t("auth_otp_label")} htmlFor="contract-admin-otp">
                      <Input
                        id="contract-admin-otp"
                        inputMode="numeric"
                        maxLength={6}
                        value={adminCode}
                        onChange={(e) => setAdminCode(e.target.value.replace(/\D/g, ""))}
                        placeholder="000000"
                      />
                    </Field>
                  </div>
                  <Button variant="outline" type="button" onClick={() => requestCode(user?.phone ?? "0911000000", true)}>
                    {t("contract_otp_send")}
                  </Button>
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => confirmCode(user?.phone ?? "0911000000", adminCode, true)}
                  >
                    {t("auth_verify")}
                  </Button>
                </div>
                {adminVerified ? (
                  <p className="mt-2 inline-flex items-center gap-2 text-[14px] font-bold text-deep">
                    <CheckCircle size={17} weight="fill" />
                    {t("contract_verified")}
                  </p>
                ) : null}
                <div className="mt-3">
                  <SignaturePad onChange={setAdminSignature} />
                </div>
                <Button variant="primary" type="button" className="mt-3" onClick={submitAdminSignature}>
                  <SealCheck size={17} weight="bold" />
                  {t("contract_admin_sign_btn")}
                </Button>
              </Card>
            ) : null}

            <Card className="bg-[#FBFCFA]">
              <dl className="grid gap-2 text-[15px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#4B5B53]">{t("contract_parties_buyer")}</dt>
                  <dd className="font-semibold text-ink">{buyer.fullName}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#4B5B53]">{t("admin_national_id")}</dt>
                  <dd className="font-mono text-[14px] font-semibold text-ink">{buyer.nationalId}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#4B5B53]">{t("calc_down")}</dt>
                  <dd className="font-semibold text-ink">{etb(contract.downPayment)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#4B5B53]">{t("calc_monthly")}</dt>
                  <dd className="font-semibold text-ink">{etb(contract.monthly)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#4B5B53]">{t("timeline_days_left")}</dt>
                  <dd className="font-semibold text-ink">
                    {Math.max(daysLeft(contract.dueDate), 0)} {t("timeline_day")}
                  </dd>
                </div>
              </dl>
              <Link
                href="#/dashboard"
                className="mt-4 inline-flex items-center gap-2 text-[15px] font-bold text-deep hover:underline"
              >
                {t("nav_dashboard")}
                <ArrowRight size={16} weight="bold" />
              </Link>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}