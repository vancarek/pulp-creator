import type { Dispatch } from "react";

import type { Draft, DraftAction } from "@/lib/new-character";

export type DraftStepProps = {
  draft: Draft;
  dispatch: Dispatch<DraftAction>;
};
