import { FlaskIcon, XIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TALENT_CHOICES } from "@/lib/rules/talent-choices";
import { WEIRD_SCIENCE } from "@/lib/rules/weird-science";

/** What mad science is, for whoever weighs a talent that brings it. */
export function WeirdScienceDialog() {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="link"
            className="pulp-label text-base text-navy uppercase underline"
          />
        }
      >
        <FlaskIcon data-icon="inline-start" weight="bold" />
        Szalona nauka
      </DialogTrigger>
      {/* A sheet from the foot of the screen. */}
      <DialogContent className="top-auto bottom-0 left-0 flex max-h-[85dvh] w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none rounded-t-2xl border-0 p-0 transition-transform duration-300 data-ending-style:translate-y-full data-starting-style:translate-y-full motion-reduce:transition-none sm:left-1/2 sm:max-w-md sm:-translate-x-1/2">
        <div className="flex items-center justify-between gap-3 rounded-t-2xl bg-navy py-2 pr-2 pl-4">
          <DialogTitle className="pulp-halo font-display text-2xl leading-none font-black text-navy uppercase italic [--halo:var(--card)]">
            Szalona nauka
          </DialogTitle>
          <DialogClose
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="Zamknij"
                className="text-card hover:bg-transparent hover:text-pulp-red"
              />
            }
          >
            <XIcon weight="bold" className="size-6" />
          </DialogClose>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {WEIRD_SCIENCE.map((part) => (
            <section key={part.title} className="flex flex-col gap-1">
              <h3 className="pulp-label text-lg text-navy uppercase">
                {part.title}
              </h3>
              {part.lines.map((line) => (
                <p key={line} className="text-base leading-snug font-medium">
                  {line}
                </p>
              ))}
            </section>
          ))}
          <section className="flex flex-col gap-1">
            <h3 className="pulp-label text-lg text-navy uppercase">
              Przykładowe gadżety
            </h3>
            <ul className="flex flex-col gap-1">
              {TALENT_CHOICES.gadzet.options.map((gadget) => (
                <li
                  key={gadget.name}
                  className="text-base leading-snug font-medium"
                >
                  <strong className="pulp-label">{gadget.name}</strong>
                  {` — ${gadget.hint}`}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
