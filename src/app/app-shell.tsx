import { Link, Outlet, useLocation } from "react-router";

import { APP_ROOT, routes } from "./routes";

export function AppShell() {
  const { pathname } = useLocation();
  // The title leads home: the reference on the public page, the app list inside the app.
  const home =
    pathname === APP_ROOT || pathname.startsWith(`${APP_ROOT}/`)
      ? routes.appHome
      : routes.reference;
  return (
    <>
      <header className="sticky top-0 z-10 border-b-4 border-double border-pulp-red bg-chrome pt-[env(safe-area-inset-top)] print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-center px-4 sm:h-20">
          <Link
            to={home}
            // Same style as the section headings; on the navy bar the colours stay
            // red with a darker navy outline and drop so they still read.
            className="pulp-heading text-4xl leading-none [--heading-fill:var(--pulp-red)] [--heading-stroke:#15163a] sm:text-5xl"
          >
            Pulp Cthulhu
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-[calc(2rem+env(safe-area-inset-bottom))] print:max-w-none print:p-0">
        <Outlet />
      </main>
    </>
  );
}
