import { useSyncExternalStore } from "react";
import { SEED_VEHICLE } from "./data/vehicle";

export type Lang = "am" | "en";
export type Role = "customer" | "super_admin";
export type ApplicationStatus =
  | "submitted"
  | "under_review"
  | "approved"
  | "rejected"
  | "contract_ready"
  | "contract_signed"
  | "vehicle_processing"
  | "shipped"
  | "delivered";

export interface User {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  passwordHash: string;
  nationalId: string;
  address: string;
  job?: string;
  monthlyIncome?: number;
  avatarDataUrl?: string;
  idFrontDataUrl?: string;
  idBackDataUrl?: string;
  role: Role;
  lang: Lang;
  verified: boolean;
  createdAt: string;
}

export interface Vehicle {
  id: string;
  model: string;
  trim: string;
  price: number;
  batteryKwh: number;
  rangeKm: number;
  motorKw: number;
  topSpeedKmh: number;
  chargeMinutes: number;
  seats: number;
  stock: number;
  images: string[];
  colors: { key: string; hex: string }[];
}

export interface Application {
  id: string;
  userId: string;
  vehicleId: string;
  downPayment: number;
  loanTermMonths: number;
  bank: string;
  job: string;
  income: number;
  docDataUrls: string[];
  status: ApplicationStatus;
  adminNote?: string;
  createdAt: string;
}

export interface Signature {
  dataUrl: string;
  signedAt: string;
  otpVerified: boolean;
}

export interface Contract {
  id: string;
  applicationId: string;
  userId: string;
  vehicleId: string;
  price: number;
  downPayment: number;
  loanAmount: number;
  loanTermMonths: number;
  monthly: number;
  contractDate: string;
  dueDate: string;
  customerSignature?: Signature;
  adminSignature?: Signature;
  status: "draft" | "customer_signed" | "fully_signed";
}

export interface Payment {
  id: string;
  userId: string;
  contractId: string;
  amount: number;
  type: "down" | "installment" | "final";
  confirmedBy: string;
  date: string;
}

export interface Notification {
  id: string;
  userId: string;
  key: string;
  params?: Record<string, string | number>;
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  at: string;
}

export interface Session {
  userId: string;
  expiresAt: number;
}

export interface DB {
  users: User[];
  vehicles: Vehicle[];
  applications: Application[];
  contracts: Contract[];
  payments: Payment[];
  notifications: Notification[];
  audit: AuditLog[];
  otps: Record<string, { code: string; expires: number }>;
  session: Session | null;
}

const STORAGE_KEY = "dalagebeya.db.v1";
const SESSION_MS = 24 * 60 * 60 * 1000;

export const nowIso = () => new Date().toISOString();

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function hashPassword(password: string): string {
  let h = 5381;
  for (let i = 0; i < password.length; i += 1) h = (h * 33) ^ password.charCodeAt(i);
  return `h${(h >>> 0).toString(36)}`;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function monthlyInstallment(principal: number, months: number, annualRate = 0.12): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRate / 12;
  return Math.round((principal * r) / (1 - Math.pow(1 + r, -months)));
}

export function daysLeft(dueIso: string): number {
  return Math.ceil((new Date(dueIso).getTime() - Date.now()) / 86400000);
}

function emptyDB(): DB {
  return {
    users: [],
    vehicles: [],
    applications: [],
    contracts: [],
    payments: [],
    notifications: [],
    audit: [],
    otps: {},
    session: null,
  };
}

function seed(): DB {
  const db = emptyDB();
  const created = nowIso();
  const admin: User = {
    id: "usr-admin",
    fullName: "Selamawit Bekele",
    phone: "0911000000",
    email: "admin@maraki.et",
    passwordHash: hashPassword("Maraki@Admin2024"),
    nationalId: "ETH-ADMIN-0001",
    address: "Bole Road, Addis Ababa",
    role: "super_admin",
    lang: "am",
    verified: true,
    createdAt: created,
  };
  const demo: User = {
    id: "usr-demo",
    fullName: "Hanna Tesfaye",
    phone: "0911223344",
    email: "hanna.tesfaye@example.com",
    passwordHash: hashPassword("Demo@2024"),
    nationalId: "ET-3391-8872",
    address: "Kazanchis, Kirkos sub-city, Addis Ababa",
    job: "Pharmacy owner",
    monthlyIncome: 85000,
    role: "customer",
    lang: "am",
    verified: true,
    createdAt: created,
  };
  db.users = [admin, demo];
  db.vehicles = [{ ...SEED_VEHICLE }];
  db.applications = [
    {
      id: "app-demo",
      userId: demo.id,
      vehicleId: SEED_VEHICLE.id,
      downPayment: 885000,
      loanTermMonths: 36,
      bank: "bank_cbe",
      job: "Pharmacy owner",
      income: 85000,
      docDataUrls: [],
      status: "under_review",
      createdAt: addDays(created, -3),
    },
  ];
  db.notifications = [
    {
      id: "ntf-demo",
      userId: demo.id,
      key: "notif_app_submitted",
      read: false,
      createdAt: addDays(created, -3),
    },
  ];
  db.audit = [{ id: "aud-seed", actor: admin.fullName, action: "System seeded", target: "database", at: created }];
  return db;
}

function load(): DB {
  if (typeof localStorage === "undefined") return seed();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw) as DB;
    if (!parsed || !Array.isArray(parsed.users)) return seed();
    const session = parsed.session && parsed.session.expiresAt > Date.now() ? parsed.session : null;
    return { ...emptyDB(), ...parsed, session };
  } catch {
    return seed();
  }
}

let db: DB = load();
const listeners = new Set<() => void>();

function persist(next: DB) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage full or unavailable — the in-memory copy keeps working */
  }
}

function commit(next: DB) {
  db = next;
  persist(next);
  listeners.forEach((l) => l());
}

export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function getDB(): DB {
  return db;
}

export function useDB(): DB {
  return useSyncExternalStore(subscribe, getDB, getDB);
}

/* ---------- session ---------- */

export function currentUser(d: DB = db): User | null {
  if (!d.session || d.session.expiresAt < Date.now()) return null;
  return d.users.find((u) => u.id === d.session?.userId) ?? null;
}

export function useCurrentUser(): User | null {
  return currentUser(useDB());
}

export function startSession(userId: string) {
  commit({ ...db, session: { userId, expiresAt: Date.now() + SESSION_MS } });
}

export function login(phone: string, password: string): { user?: User; error?: "credentials" | "unverified" } {
  const user = db.users.find((u) => u.phone === phone.trim());
  if (!user || user.passwordHash !== hashPassword(password)) return { error: "credentials" };
  if (!user.verified) return { user, error: "unverified" };
  startSession(user.id);
  return { user };
}

export function logout() {
  commit({ ...db, session: null });
}

export function isAdmin(d: DB = db): boolean {
  return currentUser(d)?.role === "super_admin";
}

/* ---------- otp ---------- */

export function sendOtp(phone: string): string {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  commit({ ...db, otps: { ...db.otps, [phone.trim()]: { code, expires: Date.now() + 5 * 60000 } } });
  return code;
}

export function verifyOtp(phone: string, code: string): boolean {
  const rec = db.otps[phone.trim()];
  if (!rec || rec.expires < Date.now() || rec.code !== code.trim()) return false;
  const otps = { ...db.otps };
  delete otps[phone.trim()];
  commit({ ...db, otps });
  return true;
}

export function verifyPhone(userId: string) {
  commit({
    ...db,
    session: { userId, expiresAt: Date.now() + SESSION_MS },
    users: db.users.map((u) => (u.id === userId ? { ...u, verified: true } : u)),
  });
}

/* ---------- users ---------- */

export interface RegisterInput {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  nationalId: string;
  address: string;
  job?: string;
  monthlyIncome?: number;
  avatarDataUrl?: string;
  idFrontDataUrl?: string;
  idBackDataUrl?: string;
}

export function registerUser(input: RegisterInput): { userId?: string; error?: "phone_taken" } {
  const phone = input.phone.trim();
  if (db.users.some((u) => u.phone === phone)) return { error: "phone_taken" };
  const { password, ...rest } = input;
  const user: User = {
    ...rest,
    phone,
    id: uid("usr"),
    passwordHash: hashPassword(password),
    role: "customer",
    lang: "am",
    verified: false,
    createdAt: nowIso(),
  };
  commit({ ...db, users: [...db.users, user] });
  return { userId: user.id };
}

export function setUserLang(userId: string, lang: Lang) {
  commit({ ...db, users: db.users.map((u) => (u.id === userId ? { ...u, lang } : u)) });
}

export function updateProfile(
  userId: string,
  patch: Partial<Omit<User, "id" | "passwordHash" | "role" | "createdAt">>,
) {
  commit({ ...db, users: db.users.map((u) => (u.id === userId ? { ...u, ...patch } : u)) });
}

export function resetPassword(phone: string, newPassword: string): boolean {
  const user = db.users.find((u) => u.phone === phone.trim());
  if (!user) return false;
  commit({
    ...db,
    users: db.users.map((u) => (u.id === user.id ? { ...u, passwordHash: hashPassword(newPassword) } : u)),
  });
  return true;
}

/* ---------- notifications & audit ---------- */

export function notify(userId: string, key: string, params?: Record<string, string | number>) {
  const notif: Notification = { id: uid("ntf"), userId, key, params, read: false, createdAt: nowIso() };
  commit({ ...db, notifications: [notif, ...db.notifications] });
}

function auditLog(actor: string, action: string, target: string) {
  commit({
    ...db,
    audit: [{ id: uid("aud"), actor, action, target, at: nowIso() }, ...db.audit].slice(0, 200),
  });
}

export function notificationsFor(d: DB, userId: string): Notification[] {
  return d.notifications.filter((n) => n.userId === userId);
}

export function unreadCount(d: DB, userId: string | undefined): number {
  if (!userId) return 0;
  return d.notifications.filter((n) => n.userId === userId && !n.read).length;
}

export function markNotificationRead(id: string) {
  commit({ ...db, notifications: db.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) });
}

export function markAllNotificationsRead(userId: string) {
  commit({
    ...db,
    notifications: db.notifications.map((n) => (n.userId === userId ? { ...n, read: true } : n)),
  });
}

/* ---------- applications ---------- */

export function getVehicle(d: DB = db): Vehicle | undefined {
  return d.vehicles[0];
}

export function applicationsFor(d: DB, userId: string): Application[] {
  return d.applications
    .filter((a) => a.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function contractsFor(d: DB, userId: string): Contract[] {
  return d.contracts.filter((c) => c.userId === userId).sort((a, b) => b.contractDate.localeCompare(a.contractDate));
}

export function paymentsFor(d: DB, userId: string): Payment[] {
  return d.payments.filter((p) => p.userId === userId).sort((a, b) => b.date.localeCompare(a.date));
}

export interface ApplicationInput {
  userId: string;
  vehicleId: string;
  downPayment: number;
  loanTermMonths: number;
  bank: string;
  job: string;
  income: number;
  docDataUrls: string[];
}

export function submitApplication(input: ApplicationInput): string {
  const app: Application = { ...input, id: uid("app"), status: "submitted", createdAt: nowIso() };
  const admins = db.users.filter((u) => u.role === "super_admin");
  const customer = db.users.find((u) => u.id === input.userId);
  const notifs: Notification[] = [
    { id: uid("ntf"), userId: input.userId, key: "notif_app_submitted", read: false, createdAt: nowIso() },
    ...admins.map((a) => ({
      id: uid("ntf"),
      userId: a.id,
      key: "notif_admin_new_app",
      params: { name: customer?.fullName ?? "" },
      read: false,
      createdAt: nowIso(),
    })),
  ];
  commit({ ...db, applications: [app, ...db.applications], notifications: [...notifs, ...db.notifications] });
  return app.id;
}

/* ---------- admin guarded reads ---------- */

export function adminUsers(d: DB = db): User[] {
  return isAdmin(d) ? d.users.filter((u) => u.role === "customer") : [];
}

export function adminApplications(d: DB = db): Application[] {
  return isAdmin(d) ? [...d.applications].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : [];
}

export function adminContracts(d: DB = db): Contract[] {
  return isAdmin(d) ? [...d.contracts].sort((a, b) => b.contractDate.localeCompare(a.contractDate)) : [];
}

export function adminPayments(d: DB = db): Payment[] {
  return isAdmin(d) ? [...d.payments].sort((a, b) => b.date.localeCompare(a.date)) : [];
}

export function adminAudit(d: DB = db): AuditLog[] {
  return isAdmin(d) ? d.audit : [];
}

export function userById(d: DB, id: string): User | undefined {
  return d.users.find((u) => u.id === id);
}

export function applicationById(d: DB, id: string): Application | undefined {
  return d.applications.find((a) => a.id === id);
}

export function contractById(d: DB, id: string): Contract | undefined {
  return d.contracts.find((c) => c.id === id);
}

export function contractForApplication(d: DB, applicationId: string): Contract | undefined {
  return d.contracts.find((c) => c.applicationId === applicationId);
}

/* ---------- admin mutations ---------- */

export function updateApplicationStatus(applicationId: string, status: ApplicationStatus, note?: string) {
  const admin = currentUser();
  if (!admin || admin.role !== "super_admin") return;
  const app = db.applications.find((a) => a.id === applicationId);
  if (!app) return;
  const next: Application = { ...app, status, adminNote: note ?? app.adminNote };
  const notifs: Notification[] = [];
  if (status === "approved") notifs.push({ id: uid("ntf"), userId: app.userId, key: "notif_app_approved", read: false, createdAt: nowIso() });
  if (status === "rejected")
    notifs.push({
      id: uid("ntf"),
      userId: app.userId,
      key: "notif_app_rejected",
      params: { note: note ?? "" },
      read: false,
      createdAt: nowIso(),
    });
  if (["vehicle_processing", "shipped", "delivered"].includes(status))
    notifs.push({
      id: uid("ntf"),
      userId: app.userId,
      key: "notif_status_changed",
      params: { status: status },
      read: false,
      createdAt: nowIso(),
    });
  commit({
    ...db,
    applications: db.applications.map((a) => (a.id === applicationId ? next : a)),
    notifications: [...notifs, ...db.notifications],
    audit: [
      { id: uid("aud"), actor: admin.fullName, action: `Application ${status}`, target: app.id, at: nowIso() },
      ...db.audit,
    ],
  });
}

export function saveAdminNote(applicationId: string, note: string) {
  const admin = currentUser();
  if (!admin || admin.role !== "super_admin") return;
  commit({
    ...db,
    applications: db.applications.map((a) => (a.id === applicationId ? { ...a, adminNote: note } : a)),
  });
}

export function createContract(
  applicationId: string,
  opts: { price: number; downPayment: number; loanTermMonths: number },
): string | null {
  const admin = currentUser();
  if (!admin || admin.role !== "super_admin") return null;
  const app = db.applications.find((a) => a.id === applicationId);
  if (!app) return null;
  if (db.contracts.some((c) => c.applicationId === applicationId)) return null;
  const contractDate = nowIso();
  const loanAmount = Math.max(opts.price - opts.downPayment, 0);
  const contract: Contract = {
    id: uid("ctr"),
    applicationId,
    userId: app.userId,
    vehicleId: app.vehicleId,
    price: opts.price,
    downPayment: opts.downPayment,
    loanAmount,
    loanTermMonths: opts.loanTermMonths,
    monthly: monthlyInstallment(loanAmount, opts.loanTermMonths),
    contractDate,
    dueDate: addDays(contractDate, 60),
    status: "draft",
  };
  commit({
    ...db,
    contracts: [contract, ...db.contracts],
    applications: db.applications.map((a) =>
      a.id === applicationId ? { ...a, status: "contract_ready" as ApplicationStatus } : a,
    ),
    notifications: [
      { id: uid("ntf"), userId: app.userId, key: "notif_contract_ready", read: false, createdAt: nowIso() },
      ...db.notifications,
    ],
    audit: [
      { id: uid("aud"), actor: admin.fullName, action: "Contract generated", target: contract.id, at: contractDate },
      ...db.audit,
    ],
  });
  return contract.id;
}

export function signContractAsCustomer(contractId: string, dataUrl: string): boolean {
  const user = currentUser();
  if (!user) return false;
  const contract = db.contracts.find((c) => c.id === contractId);
  if (!contract || contract.userId !== user.id) return false;
  const signedAt = nowIso();
  const updated: Contract = {
    ...contract,
    customerSignature: { dataUrl, signedAt, otpVerified: true },
    status: contract.adminSignature ? "fully_signed" : "customer_signed",
  };
  commit({
    ...db,
    contracts: db.contracts.map((c) => (c.id === contractId ? updated : c)),
    applications: db.applications.map((a) =>
      a.id === contract.applicationId && updated.status === "fully_signed"
        ? { ...a, status: "contract_signed" as ApplicationStatus }
        : a,
    ),
    notifications: [
      { id: uid("ntf"), userId: contract.userId, key: "notif_contract_signed", read: false, createdAt: signedAt },
      ...db.notifications,
    ],
    audit: [
      { id: uid("aud"), actor: user.fullName, action: "Customer signed contract", target: contractId, at: signedAt },
      ...db.audit,
    ],
  });
  return true;
}

export function signContractAsAdmin(contractId: string, dataUrl: string): boolean {
  const admin = currentUser();
  if (!admin || admin.role !== "super_admin") return false;
  const contract = db.contracts.find((c) => c.id === contractId);
  if (!contract) return false;
  const signedAt = nowIso();
  const updated: Contract = {
    ...contract,
    adminSignature: { dataUrl, signedAt, otpVerified: true },
    status: contract.customerSignature ? "fully_signed" : "draft",
  };
  const fully = updated.status === "fully_signed";
  commit({
    ...db,
    contracts: db.contracts.map((c) => (c.id === contractId ? updated : c)),
    applications: db.applications.map((a) =>
      a.id === contract.applicationId && fully ? { ...a, status: "contract_signed" as ApplicationStatus } : a,
    ),
    notifications: fully
      ? [
          { id: uid("ntf"), userId: contract.userId, key: "notif_contract_signed", read: false, createdAt: signedAt },
          ...db.notifications,
        ]
      : db.notifications,
    audit: [
      { id: uid("aud"), actor: admin.fullName, action: "Seller counter-signed", target: contractId, at: signedAt },
      ...db.audit,
    ],
  });
  return true;
}

export function recordPayment(input: {
  userId: string;
  contractId: string;
  amount: number;
  type: Payment["type"];
}): boolean {
  const admin = currentUser();
  if (!admin || admin.role !== "super_admin") return false;
  const payment: Payment = {
    ...input,
    id: uid("pay"),
    confirmedBy: admin.fullName,
    date: nowIso(),
  };
  commit({
    ...db,
    payments: [payment, ...db.payments],
    notifications: [
      {
        id: uid("ntf"),
        userId: input.userId,
        key: "notif_payment",
        params: { amount: input.amount },
        read: false,
        createdAt: payment.date,
      },
      ...db.notifications,
    ],
    audit: [
      { id: uid("aud"), actor: admin.fullName, action: `Payment ${input.type}`, target: input.contractId, at: payment.date },
      ...db.audit,
    ],
  });
  return true;
}

export function updateVehicle(patch: Partial<Vehicle>) {
  const admin = currentUser();
  if (!admin || admin.role !== "super_admin") return;
  commit({
    ...db,
    vehicles: db.vehicles.map((v, i) => (i === 0 ? { ...v, ...patch } : v)),
    audit: [{ id: uid("aud"), actor: admin.fullName, action: "Vehicle updated", target: "vehicles", at: nowIso() }, ...db.audit],
  });
}

export function sendDelayNotice(applicationId: string, days: number) {
  const admin = currentUser();
  if (!admin || admin.role !== "super_admin") return;
  const app = db.applications.find((a) => a.id === applicationId);
  if (!app) return;
  commit({
    ...db,
    notifications: [
      {
        id: uid("ntf"),
        userId: app.userId,
        key: "notif_delay",
        params: { days },
        read: false,
        createdAt: nowIso(),
      },
      ...db.notifications,
    ],
    audit: [{ id: uid("aud"), actor: admin.fullName, action: `Delay notice ${days}d`, target: app.id, at: nowIso() }, ...db.audit],
  });
}

export function resetEverything() {
  commit(seed());
}
