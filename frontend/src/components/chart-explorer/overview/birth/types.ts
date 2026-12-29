import { ComponentType } from "react";
import { BirthLifeAreaId } from "../../../../api/kpClient";
import { ChartHouse } from "../../../NorthIndianDiamondChart";

export type BirthOverviewIcon = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean;
}>;

export type BirthOverviewStatus = "supportive" | "mixed" | "attention";

export type BirthOverviewHighlight = {
  basis?: string[];
  icon: BirthOverviewIcon;
  label: string;
  value: string;
};

export type BirthOverviewLifeArea = {
  description: string;
  icon: BirthOverviewIcon;
  id: BirthLifeAreaId;
  keyFactors?: string[];
  score: number;
  status: BirthOverviewStatus;
  title: string;
};

export type BirthOverviewReading = {
  glance: {
    highlights: BirthOverviewHighlight[];
    summary: string;
    title: string;
  };
  lifeAreas: BirthOverviewLifeArea[];
  planetaryPeriod: {
    antardasha: string;
    description: string;
    mahadasha: string;
  };
  todayGuidance: {
    basisLabel: string;
    dateLabel: string;
    summary: string;
    title: string;
  };
};

export type OverviewChartCardProps = {
  actionIcon?: BirthOverviewIcon;
  actionLabel?: string;
  houses: ChartHouse[];
  isActionActive?: boolean;
  isActionLoading?: boolean;
  onAction?: () => void;
  onHouseSelect?: (house: number) => void;
  selectedHouse?: number | null;
  title: string;
};
