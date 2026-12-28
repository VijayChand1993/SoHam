import { BriefcaseBusiness, Clock3, FileText, GitBranch, ShieldCheck } from "lucide-react";
import { ReactNode } from "react";

import {
  BirthDateTimeRequest,
  PrashnaOverviewResponse
} from "../../../api/kpClient";
import { ChartHouse } from "../../NorthIndianDiamondChart";
import { ExploreFurtherCard } from "./prashna/ExploreFurtherCard";
import { GeneralGuidanceCard } from "./prashna/GeneralGuidanceCard";
import { OverviewBhavaChartCard } from "./prashna/OverviewBhavaChartCard";
import { PredictionBriefCard } from "./prashna/PredictionBriefCard";
import { QuestionCard } from "./prashna/QuestionCard";
import { PrashnaOverviewReading } from "./prashna/types";

const demoBhavaHouses: ChartHouse[] = [
  {
    house: 1,
    displayNumber: 4,
    planets: [
      { label: "Asc" },
      { label: "Ma" },
      { label: "Ju" },
      { label: "Ke" }
    ]
  },
  { house: 2, displayNumber: 5, planets: [] },
  { house: 3, displayNumber: 6, planets: [] },
  { house: 4, displayNumber: 7, planets: [{ label: "Ve", stateFlags: { retrograde: false, combust: false, exalted: true, debilitated: false } }] },
  {
    house: 5,
    displayNumber: 8,
    planets: [
      { label: "Su" },
      { label: "Me", stateFlags: { retrograde: false, combust: true, exalted: false, debilitated: false } }
    ]
  },
  { house: 6, displayNumber: 9, planets: [] },
  { house: 7, displayNumber: 10, planets: [{ label: "Ra" }] },
  { house: 8, displayNumber: 11, planets: [{ label: "Sa" }] },
  { house: 9, displayNumber: 12, planets: [] },
  { house: 10, displayNumber: 1, planets: [] },
  { house: 11, displayNumber: 2, planets: [] },
  { house: 12, displayNumber: 3, planets: [{ label: "Mo" }] }
];

const defaultReading: PrashnaOverviewReading = {
  askedAtLabel: "Asked on 24 Dec 2026, 08:30 PM",
  expectations: [
    {
      icon: BriefcaseBusiness,
      text: "Opportunities may emerge through professional connections."
    },
    {
      icon: Clock3,
      text: "The process may involve delays or additional discussions."
    },
    {
      icon: ShieldCheck,
      text: "Avoid making a decision without evaluating the offer carefully."
    }
  ],
  generalGuidance:
    "The planetary influences at the time of the question suggest a generally supportive period for making progress, especially in career-related matters. Stay proactive and make use of the opportunities that emerge.",
  guidanceActionLabel: "View basis",
  guidanceBasisLabel: "Based on Ruling Planets",
  locationLabel: "Bengaluru, India",
  question: "Will I get a job change in the next 3 months?",
  readingActionLabel: "Explore detailed reasoning",
  readingSummary:
    "There are indications supporting a possible career change. However, some factors may introduce delays or require additional effort.",
  readingTitle: "The Prashna Reading",
  verdictLabel: "Favourable indications",
  verdictTone: "favourable"
};

const expectationIcons = [BriefcaseBusiness, Clock3, ShieldCheck];

const unavailableExpectationText = [
  "The KP chart data is available for technical review.",
  "The AI prediction was not attached to this chart response.",
  "Use KP Details to inspect ruling planets, cusps and significators."
];

function formatAskedAtLabel(dateTime?: BirthDateTimeRequest) {
  if (!dateTime) {
    return defaultReading.askedAtLabel;
  }

  const monthLabel = new Intl.DateTimeFormat("en", { month: "short" }).format(
    new Date(Date.UTC(dateTime.year, dateTime.month - 1, dateTime.day))
  );
  const hour12 = dateTime.hour % 12 || 12;
  const period = dateTime.hour >= 12 ? "PM" : "AM";
  const minute = String(dateTime.minute).padStart(2, "0");

  return `Asked on ${dateTime.day} ${monthLabel} ${dateTime.year}, ${String(hour12).padStart(2, "0")}:${minute} ${period}`;
}

function buildReadingFromApi({
  calculatedDateTime,
  locationName,
  overview,
  question
}: {
  calculatedDateTime?: BirthDateTimeRequest;
  locationName?: string;
  overview?: PrashnaOverviewResponse | null;
  question?: string;
}): PrashnaOverviewReading {
  if (!overview) {
    return {
      askedAtLabel: formatAskedAtLabel(calculatedDateTime),
      expectations: unavailableExpectationText.map((text, index) => ({
        icon: expectationIcons[index % expectationIcons.length],
        text
      })),
      generalGuidance:
        "The chart calculation is available, but the generated Prashna reading is not available for this chart. Review the KP details and ruling planets for the technical basis.",
      guidanceActionLabel: "View basis",
      guidanceBasisLabel: "Chart data only",
      locationLabel: locationName || defaultReading.locationLabel,
      question: question || "Question unavailable",
      readingActionLabel: "Open predictions",
      readingSummary:
        "Prediction details are unavailable for this Prashna chart. This can happen for older saved charts or chart-only responses.",
      readingTitle: "The Prashna Reading",
      verdictLabel: "Prediction unavailable",
      verdictTone: "neutral"
    };
  }

  return {
    askedAtLabel: formatAskedAtLabel(calculatedDateTime),
    expectations: overview.expectations.map((text, index) => ({
      icon: expectationIcons[index % expectationIcons.length],
      text
    })),
    generalGuidance: overview.general_guidance,
    guidanceActionLabel: "View basis",
    guidanceBasisLabel: overview.basis_label,
    locationLabel: locationName || defaultReading.locationLabel,
    question: question || defaultReading.question,
    readingActionLabel: "Explore detailed reasoning",
    readingSummary: overview.summary,
    readingTitle: "The Prashna Reading",
    verdictLabel: overview.verdict_label,
    verdictTone: overview.verdict_tone
  };
}

export function PrashnaOverview({
  calculatedDateTime,
  houses,
  basisModal,
  locationName,
  onHouseSelect,
  onNavigateTab,
  onViewBasis,
  overview,
  question,
  reading,
  selectedHouse = null
}: {
  basisModal?: ReactNode;
  calculatedDateTime?: BirthDateTimeRequest;
  houses?: ChartHouse[];
  locationName?: string;
  onHouseSelect?: (house: number) => void;
  onNavigateTab?: (tab: string) => void;
  onViewBasis?: () => void;
  overview?: PrashnaOverviewResponse | null;
  question?: string;
  reading?: PrashnaOverviewReading;
  selectedHouse?: number | null;
}) {
  const chartHouses = houses?.length ? houses : demoBhavaHouses;
  const displayReading =
    reading ??
    buildReadingFromApi({
      calculatedDateTime,
      locationName,
      overview,
      question
    });

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(420px,0.95fr)]">
      <div className="space-y-5">
        <QuestionCard
          askedAtLabel={displayReading.askedAtLabel}
          locationLabel={displayReading.locationLabel}
          question={displayReading.question}
          title="Your Question"
        />
        <PredictionBriefCard
          actionLabel={displayReading.readingActionLabel}
          expectations={displayReading.expectations}
          onAction={() => onNavigateTab?.("Predictions")}
          summary={displayReading.readingSummary}
          title={displayReading.readingTitle}
          verdictLabel={displayReading.verdictLabel}
          verdictTone={displayReading.verdictTone}
        />
        <GeneralGuidanceCard
          actionLabel={displayReading.guidanceActionLabel}
          basisLabel={displayReading.guidanceBasisLabel}
          body={displayReading.generalGuidance}
          onAction={onViewBasis}
          title="General Guidance"
        />
      </div>
      <div className="space-y-5">
        <OverviewBhavaChartCard
          houses={chartHouses}
          onHouseSelect={onHouseSelect}
          selectedHouse={selectedHouse}
          title="Bhava Chart"
        />
        <ExploreFurtherCard
          actions={[
            {
              description: "Planets, signs, nakshatras, and Vedic analysis",
              icon: FileText,
              label: "Vedic Details",
              onClick: () => onNavigateTab?.("Vedic Details")
            },
            {
              description: "Cusps, star lords, sub lords and significators",
              icon: GitBranch,
              label: "KP Details",
              onClick: () => onNavigateTab?.("KP Details")
            }
          ]}
          title="Explore Further"
        />
      </div>
      {basisModal}
    </div>
  );
}
