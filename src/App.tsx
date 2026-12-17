import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { LocaleProvider } from "./i18n";
import { Layout } from "./components/Layout";
import Home from "./pages/Home";
import VehiclePage from "./pages/Vehicle";
import Auth from "./pages/Auth";
import Apply from "./pages/Apply";
import Dashboard from "./pages/Dashboard";
import ContractPage from "./pages/Contract";
import Admin from "./pages/Admin";
import { currentUser, useDB } from "./store";

function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash || "#/");

  useEffect(() => {
    const onChange = () => {
      setHash(window.location.hash || "#/");
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return hash;
}

function Router() {
  const db = useDB();
  const user = currentUser(db);
  const hash = useHashRoute();
  const raw = hash.replace(/^#/, "").split("?")[0];
  const path = raw.replace(/\/+$/, "") || "/";
  const segments = path.split("/").filter(Boolean);
  const [first, second] = segments;

  let page = <Home />;
  if (!first) {
    page = <Home />;
  } else if (first === "vehicle") {
    page = <VehiclePage />;
  } else if (first === "auth") {
    page = <Auth />;
  } else if (first === "apply") {
    page = user ? <Apply /> : <Auth />;
  } else if (first === "dashboard") {
    page = user ? <Dashboard /> : <Auth />;
  } else if (first === "admin") {
    page = <Admin />;
  } else if (first === "contract" && second) {
    page = <ContractPage id={second} />;
  }

  return <Layout route={path}>{page}</Layout>;
}

export default function App() {
  return (
    <LocaleProvider>
      <Router />
      <Toaster richColors position="bottom-right" closeButton />
    </LocaleProvider>
  );
}
