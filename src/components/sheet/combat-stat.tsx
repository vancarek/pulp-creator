/** A rounded box with its name above, as in the sheet's "Walka". */
export function CombatStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center justify-end gap-1">
      <span className="pulp-label text-center text-sm leading-tight text-navy italic">
        {label}
      </span>
      <span className="grid min-h-14 w-full place-items-center rounded-3xl border-2 border-[var(--frame)] px-3 font-display text-3xl font-bold">
        {value}
      </span>
    </div>
  );
}
