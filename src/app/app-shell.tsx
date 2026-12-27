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
      <header className="pulp-marble pulp-braid-bottom sticky top-0 z-10 pt-[env(safe-area-inset-top)] print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-center px-4 sm:h-20">
          <Link
            to={home}
            aria-label="Pulp Cthulhu"
            className="pulp-logo rounded-sm text-4xl leading-none outline-none focus-visible:ring-3 focus-visible:ring-ring sm:text-5xl"
          >
            <b>P</b>ulp <b>C</b>thulhu
          </Link>
        </div>
      </header>
      {/* The frame fills the screen; only its content keeps a readable width.
          Its top edge is the header's, so it stays while scrolling. */}
      <main className="pulp-frame flex-1 border-t-0 px-4 pt-4 pb-[calc(2rem+env(safe-area-inset-bottom))] print:border-0 print:p-0">
        <div className="mx-auto max-w-6xl print:max-w-none">
          <Outlet />
        </div>
      </main>
    </>
  );
}
