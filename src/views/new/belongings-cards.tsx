import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";

import { AreaField, TextField } from "./fields";
import type { OptionalProps } from "./step-optional";

export function BelongingsCards({ value, onChange: set }: OptionalProps) {
  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2">
      <Card id="dobytek" className="scroll-mt-20 [--frame:var(--navy)]">
        <SectionHeading band>Gotówka i Dobytek</SectionHeading>
        <CardContent className="flex flex-col gap-3">
          <TextField
            label="Poziom wydatków"
            value={value.spendingLevel}
            onValue={(spendingLevel) => set({ spendingLevel })}
          />
          <TextField
            label="Gotówka"
            value={value.cash}
            onValue={(cash) => set({ cash })}
          />
          <AreaField
            label="Dobytek"
            value={value.assets}
            onValue={(assets) => set({ assets })}
          />
        </CardContent>
      </Card>
      <Card id="ekwipunek" className="scroll-mt-20 [--frame:var(--navy)]">
        <SectionHeading band>Ekwipunek</SectionHeading>
        <CardContent>
          <AreaField
            label="Co masz przy sobie?"
            className="lg:min-h-64"
            value={value.equipment}
            onValue={(equipment) => set({ equipment })}
          />
        </CardContent>
      </Card>
    </div>
  );
}
