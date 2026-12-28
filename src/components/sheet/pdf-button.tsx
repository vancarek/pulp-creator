import { FilePdfIcon } from "@phosphor-icons/react";
import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";

/** Saves the sheet as a PDF: the browser's own printing of it. */
export function PdfButton(props: ComponentProps<typeof Button>) {
  return (
    <Button variant="outline" {...props} onClick={() => window.print()}>
      <FilePdfIcon data-icon="inline-start" weight="bold" />
      Zapisz jako PDF
    </Button>
  );
}
