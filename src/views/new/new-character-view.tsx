import { routes } from "@/app/routes";
import { ViewHeader } from "@/components/view-header";

/** The fresh start's path; its creator isn't built yet. */
export function NewCharacterView() {
  return (
    <section className="flex flex-col gap-4">
      <ViewHeader backTo={routes.appHome} backLabel="Wróć">
        Nowa postać
      </ViewHeader>
      <p className="text-center text-muted-foreground">
        Kreator nowej postaci jest jeszcze w przygotowaniu.
      </p>
    </section>
  );
}
