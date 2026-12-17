import { useState, type ReactNode } from "react";
import { Bell, List, MapPin, Phone, SignOut, X } from "@phosphor-icons/react";
import { Link } from "./AppUI";
import { useI18n } from "../i18n";
import { currentUser, logout, markAllNotificationsRead, markNotificationRead, notificationsFor, unreadCount, useDB } from "../store";

const navLink = "rounded-lg px-3 py-2 text-[15px] font-semibold transition";

export function Layout({ children, route }: { children: ReactNode; route: string }) {
  const db = useDB();
  const user = currentUser(db);
  const { t, lang, setLang, date } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const unread = unreadCount(db, user?.id);
  const notifs = user ? notificationsFor(db, user.id) : [];

  const links: { href: string; label: string }[] = [
    { href: "#/", label: t("nav_home") },
    { href: "#/vehicle", label: t("nav_vehicle") },
    { href: "#/apply", label: t("nav_apply") },
  ];
  if (user) links.push({ href: "#/dashboard", label: t("nav_dashboard") });
  if (user?.role === "super_admin") links.push({ href: "#/admin", label: t("nav_admin") });

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="sticky top-0 z-40 border-b border-[#E1E6DE] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
          <Link href="#/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-deep text-[15px] font-extrabold text-gold">ዳ</span>
            <span className="leading-tight">
              <span className="block text-[16px] font-extrabold tracking-tight text-ink">{t("brand_name")}</span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B7A72]">MARAKI</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${navLink} ${route === item.href.slice(1) ? "bg-[#EDF2EC] text-deep" : "text-[#40514A] hover:bg-[#F4F7F2]"}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === "am" ? "en" : "am")}
              className="rounded-lg border border-[#D6DCD4] px-3 py-2 text-[13px] font-bold text-deep transition hover:border-deep hover:bg-[#F4F7F2]"
            >
              {t("lang_switch")}
            </button>

            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setBellOpen((v) => !v)}
                  aria-label={t("nav_notifications")}
                  className="relative rounded-lg border border-[#D6DCD4] p-2 text-deep transition hover:border-deep hover:bg-[#F4F7F2]"
                >
                  <Bell size={18} weight="bold" />
                  {unread > 0 ? (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-extrabold text-[#1B1602]">
                      {unread}
                    </span>
                  ) : null}
                </button>
                {bellOpen ? (
                  <div className="absolute right-0 mt-2 w-[320px] overflow-hidden rounded-2xl border border-[#E1E6DE] bg-white shadow-xl">
                    <div className="flex items-center justify-between border-b border-[#EDF0EA] px-4 py-3">
                      <p className="text-[14px] font-bold text-ink">{t("nav_notifications")}</p>
                      <button
                        type="button"
                        onClick={() => markAllNotificationsRead(user.id)}
                        className="text-[12px] font-semibold text-deep hover:underline"
                      >
                        {t("dash_mark_all_read")}
                      </button>
                    </div>
                    <ul className="max-h-[320px] overflow-y-auto">
                      {notifs.length === 0 ? (
                        <li className="px-4 py-6 text-center text-[14px] text-[#5F6E66]">{t("nav_no_notifs")}</li>
                      ) : (
                        notifs.map((n) => (
                          <li key={n.id} className={n.read ? "bg-white" : "bg-[#FBF8EC]"}>
                            <button
                              type="button"
                              onClick={() => markNotificationRead(n.id)}
                              className="block w-full px-4 py-3 text-left hover:bg-[#F4F7F2]"
                            >
                              <p className="text-[14px] leading-snug text-ink">{t(n.key, n.params)}</p>
                              <p className="mt-1 text-[12px] text-[#6B7A72]">{date(n.createdAt)}</p>
                            </button>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : null}

            {user ? (
              <button
                type="button"
                onClick={() => logout()}
                className="hidden items-center gap-1.5 rounded-lg border border-[#D6DCD4] px-3 py-2 text-[13px] font-bold text-deep transition hover:border-deep sm:flex"
              >
                <SignOut size={16} weight="bold" />
                {t("nav_logout")}
              </button>
            ) : (
              <Link
                href="#/auth"
                className="hidden rounded-lg bg-deep px-4 py-2 text-[14px] font-bold text-white transition hover:bg-[#0f5138] sm:block"
              >
                {t("nav_login")}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={t("nav_menu")}
              className="rounded-lg border border-[#D6DCD4] p-2 text-deep lg:hidden"
            >
              {menuOpen ? <X size={18} weight="bold" /> : <List size={18} weight="bold" />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div className="border-t border-[#E1E6DE] bg-white px-5 py-3 lg:hidden">
            <nav className="flex flex-col gap-1">
              {links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`${navLink} ${route === item.href.slice(1) ? "bg-[#EDF2EC] text-deep" : "text-[#40514A]"}`}
                >
                  {item.label}
                </Link>
              ))}
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                  }}
                  className={`${navLink} text-left text-[#7A2E2E]`}
                >
                  {t("nav_logout")}
                </button>
              ) : (
                <Link href="#/auth" onClick={() => setMenuOpen(false)} className={`${navLink} text-deep`}>
                  {t("nav_login")}
                </Link>
              )}
            </nav>
          </div>
        ) : null}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-16 border-t border-[#E1E6DE] bg-deep text-white">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-3">
          <div>
            <p className="text-[18px] font-extrabold text-white">{t("brand_name")}</p>
            <p className="mt-1 text-[13px] font-semibold uppercase tracking-[0.16em] text-gold">{t("brand_sub")}</p>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-white/80">{t("footer_about")}</p>
          </div>
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{t("footer_links")}</p>
            <ul className="mt-3 flex flex-col gap-2 text-[15px] text-white/85">
              {links.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-gold">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{t("footer_contact")}</p>
            <ul className="mt-3 flex flex-col gap-2 text-[15px] text-white/85">
              <li className="flex items-start gap-2">
                <Phone size={18} weight="bold" className="mt-0.5 shrink-0 text-gold" />
                <a href="tel:+251952867007" className="hover:text-gold">
                  {t("footer_phone")}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={18} weight="bold" className="mt-0.5 shrink-0 text-gold" />
                <span>{t("footer_address")}</span>
              </li>
              <li className="text-white/70">{t("footer_hours")}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/15">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-5 text-[13px] text-white/60 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p>
              © {new Date().getFullYear()} MARAKI Import &amp; Export. {t("footer_rights")}
            </p>
            <p className="max-w-xl">{t("footer_disclaimer")}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}