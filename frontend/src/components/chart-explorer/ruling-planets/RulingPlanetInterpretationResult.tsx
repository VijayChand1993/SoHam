import { AlertTriangle, CheckCircle2, HelpCircle, Link2, Scale } from "lucide-react";
import type { ReactNode } from "react";

import type { PrashnaRulingPlanetInterpretationResponse } from "../../../api/kpClient";

type RulingPlanetInterpretationResultProps = {
  interpretation: PrashnaRulingPlanetInterpretationResponse;
};

type InterpretationListProps = {
  items: string[];
};

function InterpretationList({ items }: InterpretationListProps) {
  if (!items.length) {
    return (
      <p className="text-[13px] font-semibold leading-6 text-[#6a6078]">
        No specific points returned.
      </p>
    );
  }

  return (
    <ul className="grid gap-2">
      {items.map((item, index) => (
        <li
          className="rounded-lg border border-[#eee8f4] bg-[#fbf9fd] px-3 py-2 text-[13px] font-semibold leading-6 text-[#2f2942]"
          key={`${item}-${index}`}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

function Section({
  children,
  icon,
  title
}: {
  children: ReactNode;
  icon: ReactNode;
  title: string;
}) {
  return (
    <section>
      <div className="mb-2 flex items-center gap-2 text-[13px] font-extrabold uppercase tracking-[0.04em] text-[#4b2a8a]">
        {icon}
        {title}
      </div>
      {children}
    </section>
  );
}

export function formatRulingPlanetInterpretationText(
  interpretation: PrashnaRulingPlanetInterpretationResponse | null
) {
  if (!interpretation) {
    return "";
  }

  return [
    interpretation.title,
    interpretation.summary,
    interpretation.question_connection.length
      ? `Question connection:\n${interpretation.question_connection.join("\n")}`
      : "",
    interpretation.supportive_indications.length
      ? `Supportive indications:\n${interpretation.supportive_indications.join("\n")}`
      : "",
    interpretation.challenging_indications.length
      ? `Challenging indications:\n${interpretation.challenging_indications.join("\n")}`
      : "",
    `Weight:\n${interpretation.weight}`,
    interpretation.limitations.length
      ? `Limitations:\n${interpretation.limitations.join("\n")}`
      : ""
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function RulingPlanetInterpretationResult({
  interpretation
}: RulingPlanetInterpretationResultProps) {
  return (
    <div className="grid gap-4 text-[#171035]">
      <div>
        <h4 className="text-[18px] font-extrabold leading-tight">
          {interpretation.title}
        </h4>
        <p className="mt-2 text-[14px] font-medium leading-6 text-[#2f2942]">
          {interpretation.summary}
        </p>
      </div>

      <Section
        icon={<Link2 aria-hidden="true" className="h-4 w-4" />}
        title="Question Connection"
      >
        <InterpretationList items={interpretation.question_connection} />
      </Section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Section
          icon={<CheckCircle2 aria-hidden="true" className="h-4 w-4" />}
          title="Supportive Indications"
        >
          <InterpretationList items={interpretation.supportive_indications} />
        </Section>

        <Section
          icon={<AlertTriangle aria-hidden="true" className="h-4 w-4" />}
          title="Challenging Indications"
        >
          <InterpretationList items={interpretation.challenging_indications} />
        </Section>
      </div>

      <Section
        icon={<Scale aria-hidden="true" className="h-4 w-4" />}
        title="Weight"
      >
        <p className="rounded-lg border border-[#e7dcf5] bg-[#f8f4fd] px-3 py-2 text-[13px] font-bold leading-6 text-[#2f2942]">
          {interpretation.weight}
        </p>
      </Section>

      <Section
        icon={<HelpCircle aria-hidden="true" className="h-4 w-4" />}
        title="Limitations"
      >
        <InterpretationList items={interpretation.limitations} />
      </Section>
    </div>
  );
}
