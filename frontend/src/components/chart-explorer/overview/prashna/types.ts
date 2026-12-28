import { ComponentType } from "react";

import { ChartHouse } from "../../../NorthIndianDiamondChart";

export type PrashnaVerdictTone = "favourable" | "mixed" | "challenging" | "neutral";

export type QuestionCardProps = {
  askedAtLabel: string;
  locationLabel: string;
  question: string;
  title: string;
};

export type PredictionExpectation = {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  text: string;
};

export type PredictionBriefCardProps = {
  actionLabel: string;
  expectations: PredictionExpectation[];
  onAction?: () => void;
  summary: string;
  title: string;
  verdictLabel: string;
  verdictTone: PrashnaVerdictTone;
};

export type GeneralGuidanceCardProps = {
  actionLabel: string;
  basisLabel: string;
  body: string;
  onAction?: () => void;
  title: string;
};

export type OverviewBhavaChartCardProps = {
  houses: ChartHouse[];
  onHouseSelect?: (house: number) => void;
  selectedHouse?: number | null;
  title: string;
};

export type ExploreFurtherAction = {
  description: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  onClick?: () => void;
};

export type ExploreFurtherCardProps = {
  actions: ExploreFurtherAction[];
  title: string;
};

export type PrashnaOverviewReading = {
  askedAtLabel: string;
  expectations: PredictionExpectation[];
  generalGuidance: string;
  guidanceActionLabel: string;
  guidanceBasisLabel: string;
  locationLabel: string;
  question: string;
  readingActionLabel: string;
  readingSummary: string;
  readingTitle: string;
  verdictLabel: string;
  verdictTone: PrashnaVerdictTone;
};
