import { useLayoutEffect } from "react";
import { useLocation, useNavigate } from "react-router";

import type { EditTarget } from "@/lib/edit-target";

/** What the sheet's edit button asked for, if that's how one got here. */
export function useEditTarget(): EditTarget | null {
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const target = (state as { edit?: EditTarget } | null)?.edit ?? null;

  // Forgotten once used, so a reload stays on the step reached since. Done as
  // the step appears: a late replace would land on the sheet's own entry if the
  // player had already gone back.
  useLayoutEffect(() => {
    if (!target) return;
    const card = target.card && document.getElementById(target.card);
    if (card) card.scrollIntoView();
    else window.scrollTo({ top: 0 });
    void navigate(pathname, { replace: true, state: null });
  }, [target, pathname, navigate]);

  return target;
}
