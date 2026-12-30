import { LucideIcon } from "lucide-react";

export type KpDetailsSection =
  | "bhava_cusps"
  | "planetary_positions"
  | "significators"
  | "ruling_planets";

export type KpSectionTab = {
  id: KpDetailsSection;
  label: string;
  icon: LucideIcon;
};

export type KpLordHierarchyItem = {
  label: string;
  value: string;
};

export type KpStatusTone = "neutral" | "supportive" | "warning" | "danger";

export type KpChartContextItem = {
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: "default" | "sun";
};
