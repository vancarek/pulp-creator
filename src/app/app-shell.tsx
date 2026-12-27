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
      <header className="pulp-marble sticky top-0 z-10 border-b-2 border-navy pt-[env(safe-area-inset-top)] print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-center px-4 sm:h-20">
          <Link
            to={home}
            className="pulp-logo rounded-sm text-3xl leading-none outline-none focus-visible:ring-3 focus-visible:ring-ring sm:text-5xl"
          >
            Pulp Cthulhu
          </Link>
        </div>
      </header>
      <main className="pulp-frame mx-auto max-w-6xl px-4 pt-4 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:my-3 print:m-0 print:max-w-none print:border-0 print:p-0">
        <Outlet />
      </main>
    </>
  );
}
