import { Link } from "react-router";

/**
 * Over an untouched Call of Cthulhu investigator: the file is stamped as old,
 * the upgrade still ahead. All of it leads there.
 */
export function UpgradeAlert() {
  return (
    <Link
      to="edytuj"
      className="flex items-center gap-3 border-2 border-pulp-red bg-card px-3 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring print:hidden"
    >
      <span className="grid size-20 shrink-0 -rotate-12 place-items-center rounded-full border-4 border-double border-pulp-red text-center">
        <span className="pulp-label text-sm leading-none text-pulp-red uppercase italic [text-shadow:0.75px_0.75px_0_var(--navy)]">
          Zew
          <br />
          Cthulhu
          <br />
          1920
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center">
        <span className="text-lg leading-snug font-medium">
          Ta karta ma jeszcze stare statystyki.
        </span>
        <span className="pulp-logo text-[1.75rem] leading-tight whitespace-nowrap">
          <b>C</b>zas <b>n</b>a <b>P</b>ulp?
        </span>
      </span>
    </Link>
  );
}
