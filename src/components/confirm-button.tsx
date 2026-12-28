import type { ComponentProps, ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/** A button for what can't be undone: it asks first. */
export function ConfirmButton({
  question,
  note,
  yes,
  onConfirm,
  children,
  ...button
}: {
  question: string;
  /** What will happen. */
  note: string;
  /** The answer that does it. */
  yes: string;
  onConfirm: () => void;
  children: ReactNode;
} & Omit<ComponentProps<typeof Button>, "onClick">) {
  return (
    <Dialog>
      <DialogTrigger render={<Button {...button} />}>{children}</DialogTrigger>
      <DialogContent className="max-w-md gap-4 p-6 text-center">
        <DialogTitle className="pulp-label text-2xl text-pulp-red">
          {question}
        </DialogTitle>
        <p className="text-lg leading-tight">{note}</p>
        <div className="flex justify-center gap-2">
          <DialogClose
            render={<Button variant="outline" className="h-11 text-base" />}
          >
            Nie
          </DialogClose>
          <DialogClose
            render={<Button variant="accent" className="h-11 text-base" />}
            onClick={onConfirm}
          >
            {yes}
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
