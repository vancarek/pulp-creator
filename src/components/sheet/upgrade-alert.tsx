import { Link } from "react-router";

/** Over an untouched Call of Cthulhu investigator: the upgrade is still ahead. */
export function UpgradeAlert() {
  return (
    <aside className="flex flex-col items-center gap-1 rounded-xl border-[5px] border-navy bg-card px-3 py-3 text-center print:hidden">
      <p className="text-lg leading-snug font-medium">
        Ta karta ma jeszcze statystyki z Zewu Cthulhu.
      </p>
      <Link
        to="edytuj"
        className="pulp-label rounded-md text-xl text-navy outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        Może to już{" "}
        <span className="pulp-logo text-2xl whitespace-nowrap">
          <b>C</b>zas <b>n</b>a <b>P</b>ulp?
        </span>
      </Link>
    </aside>
  );
}
