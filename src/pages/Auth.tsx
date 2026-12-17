import { useState } from "react";
import { toast } from "sonner";
import { ShieldCheck, UserPlus, SignIn } from "@phosphor-icons/react";
import { Button, FileField, Field, Input, Link } from "../components/AppUI";
import { useI18n } from "../i18n";
import { login, registerUser, resetPassword, sendOtp, verifyOtp, verifyPhone } from "../store";

type Mode = "login" | "register" | "reset" | "otp";

const go = (hash: string) => {
  window.location.hash = hash;
};

interface RegForm {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  confirm: string;
  nationalId: string;
  address: string;
  job: string;
  income: string;
  avatarDataUrl?: string;
  idFrontDataUrl?: string;
  idBackDataUrl?: string;
}

const blank: RegForm = {
  fullName: "",
  phone: "",
  email: "",
  password: "",
  confirm: "",
  nationalId: "",
  address: "",
  job: "",
  income: "",
};

export default function Auth() {
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode>("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [issuedCode, setIssuedCode] = useState("");
  const [purpose, setPurpose] = useState<"register" | "reset">("register");
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [form, setForm] = useState<RegForm>(blank);

  const patch = (key: keyof RegForm, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const dispatchOtp = (targetPhone: string) => {
    const generated = sendOtp(targetPhone);
    setIssuedCode(generated);
    toast.success(t("toast_otp_sent", { code: generated }));
  };

  const handleLogin = () => {
    if (!phone.trim() || !password) {
      toast.error(t("toast_fill_fields"));
      return;
    }
    const result = login(phone, password);
    if (result.error === "credentials") {
      toast.error(t("toast_bad_credentials"));
      return;
    }
    if (result.error === "unverified" && result.user) {
      setPendingUserId(result.user.id);
      setPurpose("register");
      dispatchOtp(result.user.phone);
      setMode("otp");
      return;
    }
    toast.success(t("toast_login_ok"));
    go(result.user?.role === "super_admin" ? "#/admin" : "#/dashboard");
  };

  const handleRegister = () => {
    if (!form.fullName.trim() || !form.phone.trim() || !form.nationalId.trim() || !form.address.trim() || !form.password) {
      toast.error(t("toast_fill_fields"));
      return;
    }
    if (form.password.length < 6) {
      toast.error(t("auth_password_rule"));
      return;
    }
    if (form.password !== form.confirm) {
      toast.error(t("toast_fill_fields"));
      return;
    }
    const { confirm: _confirm, income, ...rest } = form;
    const result = registerUser({
      ...rest,
      monthlyIncome: income ? Number(income) : undefined,
    });
    if (result.error === "phone_taken") {
      toast.error(t("toast_phone_taken"));
      return;
    }
    if (!result.userId) return;
    setPendingUserId(result.userId);
    setPurpose("register");
    dispatchOtp(form.phone);
    setMode("otp");
  };

  const handleResetRequest = () => {
    if (!phone.trim()) {
      toast.error(t("toast_phone_missing"));
      return;
    }
    setPurpose("reset");
    setMode("otp");
    dispatchOtp(phone);
  };

  const handleVerify = () => {
    if (!verifyOtp(phone, code)) {
      toast.error(t("toast_otp_invalid"));
      return;
    }
    if (purpose === "register") {
      if (pendingUserId) verifyPhone(pendingUserId);
      toast.success(t("toast_register_ok"));
      go("#/dashboard");
      return;
    }
    if (newPassword.length < 6) {
      toast.error(t("auth_password_rule"));
      return;
    }
    if (!resetPassword(phone, newPassword)) {
      toast.error(t("toast_phone_missing"));
      return;
    }
    toast.success(t("toast_password_changed"));
    setNewPassword("");
    setCode("");
    setMode("login");
  };

  const tabs: { key: Mode; label: string }[] = [
    { key: "login", label: t("auth_login_title") },
    { key: "register", label: t("auth_register_title") },
    { key: "reset", label: t("auth_reset_title") },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="rounded-3xl bg-deep p-7 text-white sm:p-9">
          <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-gold">{t("brand_sub")}</p>
          <h1 className="mt-3 text-[28px] font-extrabold leading-tight sm:text-[34px]">{t("brand_tagline")}</h1>
          <ul className="mt-7 space-y-4 text-[15px] leading-relaxed text-white/85">
            <li className="flex gap-3">
              <ShieldCheck size={22} weight="duotone" className="mt-0.5 shrink-0 text-gold" />
              {t("auth_secure_note")}
            </li>
            <li className="flex gap-3">
              <UserPlus size={22} weight="duotone" className="mt-0.5 shrink-0 text-gold" />
              {t("auth_id_hint")}
            </li>
            <li className="flex gap-3">
              <SignIn size={22} weight="duotone" className="mt-0.5 shrink-0 text-gold" />
              {t("auth_admin_otp_note")}
            </li>
          </ul>
          <div className="mt-8 rounded-xl border border-white/20 bg-black/25 p-4 font-mono text-[13px] leading-relaxed text-white/75">
            <p>{t("auth_admin_hint")}</p>
            <p className="mt-1">{t("auth_demo_hint")}</p>
          </div>
        </aside>

        <section className="rounded-3xl border border-[#E1E6DE] bg-white p-6 sm:p-8">
          {mode === "otp" ? (
            <div>
              <h2 className="text-[24px] font-extrabold text-ink">{t("auth_otp_title")}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-[#4B5B53]">{t("auth_otp_body", { phone })}</p>
              <div className="mt-4 rounded-xl border border-gold/50 bg-[#FBF5DF] px-4 py-3">
                <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#6B5410]">{t("toast_otp_sent", { code: issuedCode })}</p>
              </div>
              <div className="mt-5 grid gap-4">
                <Field label={t("auth_otp_label")} htmlFor="otp">
                  <Input
                    id="otp"
                    inputMode="numeric"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="000000"
                    autoComplete="one-time-code"
                  />
                </Field>
                {purpose === "reset" ? (
                  <Field label={t("f_new_password")} htmlFor="new-pass" hint={t("auth_password_rule")}>
                    <Input
                      id="new-pass"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      autoComplete="new-password"
                    />
                  </Field>
                ) : null}
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button onClick={handleVerify} type="button">
                  {t("auth_verify")}
                </Button>
                <Button variant="outline" type="button" onClick={() => dispatchOtp(phone)}>
                  {t("auth_resend")}
                </Button>
                <Button variant="ghost" type="button" onClick={() => setMode("login")}>
                  {t("auth_back_to_login")}
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap gap-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setMode(tab.key)}
                    className={`rounded-xl px-3.5 py-2 text-[14px] font-bold transition ${
                      mode === tab.key ? "bg-deep text-white" : "border border-[#D6DCD4] text-[#40514A] hover:border-deep"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {mode === "login" ? (
                <div className="mt-6">
                  <h2 className="text-[24px] font-extrabold text-ink">{t("auth_login_title")}</h2>
                  <p className="mt-1 text-[15px] text-[#4B5B53]">{t("auth_login_sub")}</p>
                  <div className="mt-5 grid gap-4">
                    <Field label={t("f_phone")} htmlFor="login-phone">
                      <Input id="login-phone" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="09xx xxx xxx" />
                    </Field>
                    <Field label={t("f_password")} htmlFor="login-pass">
                      <Input
                        id="login-pass"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                      />
                    </Field>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Button type="button" onClick={handleLogin}>
                      {t("auth_submit_login")}
                    </Button>
                    <button
                      type="button"
                      onClick={() => setMode("reset")}
                      className="text-[14px] font-semibold text-deep underline decoration-gold decoration-2 underline-offset-4"
                    >
                      {t("auth_forgot")}
                    </button>
                  </div>
                  <p className="mt-5 text-[14px] text-[#5F6E66]">
                    {t("auth_no_account")}{" "}
                    <button type="button" onClick={() => setMode("register")} className="font-bold text-deep hover:underline">
                      {t("nav_register")}
                    </button>
                  </p>
                </div>
              ) : null}

              {mode === "register" ? (
                <div className="mt-6">
                  <h2 className="text-[24px] font-extrabold text-ink">{t("auth_register_title")}</h2>
                  <p className="mt-1 text-[15px] text-[#4B5B53]">{t("auth_register_sub")}</p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <Field label={t("f_fullname")} htmlFor="reg-name">
                      <Input id="reg-name" value={form.fullName} onChange={(e) => patch("fullName", e.target.value)} autoComplete="name" />
                    </Field>
                    <Field label={t("f_phone")} htmlFor="reg-phone">
                      <Input id="reg-phone" value={form.phone} onChange={(e) => patch("phone", e.target.value)} autoComplete="tel" />
                    </Field>
                    <Field label={t("f_email")} htmlFor="reg-email">
                      <Input id="reg-email" type="email" value={form.email} onChange={(e) => patch("email", e.target.value)} autoComplete="email" />
                    </Field>
                    <Field label={t("f_national_id")} htmlFor="reg-nid">
                      <Input id="reg-nid" value={form.nationalId} onChange={(e) => patch("nationalId", e.target.value)} placeholder="ET-0000-0000" />
                    </Field>
                    <Field label={t("f_password")} htmlFor="reg-pass" hint={t("auth_password_rule")}>
                      <Input
                        id="reg-pass"
                        type="password"
                        value={form.password}
                        onChange={(e) => patch("password", e.target.value)}
                        autoComplete="new-password"
                      />
                    </Field>
                    <Field label={t("f_confirm")} htmlFor="reg-confirm">
                      <Input
                        id="reg-confirm"
                        type="password"
                        value={form.confirm}
                        onChange={(e) => patch("confirm", e.target.value)}
                        autoComplete="new-password"
                      />
                    </Field>
                    <Field label={t("f_job")} htmlFor="reg-job">
                      <Input id="reg-job" value={form.job} onChange={(e) => patch("job", e.target.value)} />
                    </Field>
                    <Field label={t("f_income")} htmlFor="reg-income" hint={t("common_optional")}>
                      <Input id="reg-income" inputMode="numeric" value={form.income} onChange={(e) => patch("income", e.target.value.replace(/\D/g, ""))} />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field label={t("f_address")} htmlFor="reg-address">
                        <Input id="reg-address" value={form.address} onChange={(e) => patch("address", e.target.value)} />
                      </Field>
                    </div>
                    <FileField label={t("f_photo")} value={form.avatarDataUrl} onChange={(v) => setForm((p) => ({ ...p, avatarDataUrl: v }))} />
                    <FileField
                      label={t("f_id_front")}
                      hint={t("auth_id_hint")}
                      value={form.idFrontDataUrl}
                      onChange={(v) => setForm((p) => ({ ...p, idFrontDataUrl: v }))}
                    />
                    <FileField label={t("f_id_back")} value={form.idBackDataUrl} onChange={(v) => setForm((p) => ({ ...p, idBackDataUrl: v }))} />
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Button type="button" onClick={handleRegister}>
                      {t("auth_submit_register")}
                    </Button>
                    <span className="text-[14px] text-[#5F6E66]">
                      {t("auth_have_account")}{" "}
                      <button type="button" onClick={() => setMode("login")} className="font-bold text-deep hover:underline">
                        {t("nav_login")}
                      </button>
                    </span>
                  </div>
                </div>
              ) : null}

              {mode === "reset" ? (
                <div className="mt-6">
                  <h2 className="text-[24px] font-extrabold text-ink">{t("auth_reset_title")}</h2>
                  <p className="mt-1 text-[15px] text-[#4B5B53]">{t("auth_reset_sub")}</p>
                  <div className="mt-5 grid gap-4">
                    <Field label={t("f_phone")} htmlFor="reset-phone">
                      <Input id="reset-phone" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
                    </Field>
                  </div>
                  <div className="mt-5">
                    <Button type="button" onClick={handleResetRequest}>
                      {t("auth_submit_reset")}
                    </Button>
                  </div>
                </div>
              ) : null}

              <p className="mt-6 text-[13px] leading-relaxed text-[#7A887F]">
                {t("footer_disclaimer")}{" "}
                <Link href="#/vehicle" className="font-semibold text-deep hover:underline">
                  {t("nav_vehicle")}
                </Link>
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
