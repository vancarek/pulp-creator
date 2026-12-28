import { Link } from "react-router";

/**
 * Over an untouched Call of Cthulhu investigator: the file is stamped as old,
 * the upgrade still ahead. All of it leads there.
 */
export function UpgradeAlert() {
  return (
    <Link
      to="edytuj"
      className="flex items-center gap-3 border-2 border-pulp-red bg-navy px-3 py-3 text-chrome-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring lg:justify-center lg:gap-5 print:hidden"
    >
      <span className="grid size-20 shrink-0 -rotate-12 place-items-center rounded-full border-4 border-double border-pulp-red bg-card text-center">
        <span className="pulp-label text-sm leading-none text-pulp-red uppercase italic [text-shadow:0.75px_0.75px_0_var(--navy)]">
          Zew
          <br />
          Cthulhu
          <br />
          1920
        </span>
      </span>
      {/* On a computer the stamp and the words sit together in the middle. */}
      <span className="@container flex min-w-0 flex-1 flex-col items-center gap-1 text-center lg:[container-type:normal] lg:flex-none lg:items-start lg:text-left">
        {/* One line on any phone: the size follows the room beside the stamp. */}
        <span className="text-[length:min(1.125rem,7.6cqw)] leading-snug font-medium whitespace-nowrap lg:text-lg">
          Ta karta ma jeszcze stare statystyki.
        </span>
        {/* The logo's navy letters would sink into the navy: light ones here. */}
        <span className="pulp-logo text-[1.75rem] leading-tight whitespace-nowrap text-card">
          <b>C</b>zas <b>n</b>a <b>P</b>ulp?
        </span>
      </span>
    </Link>
  );
}
