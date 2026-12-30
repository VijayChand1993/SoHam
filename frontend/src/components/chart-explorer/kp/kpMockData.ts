import { KpDetailsSection } from "./types";

export const kpSectionSummaries: Record<
  KpDetailsSection,
  {
    title: string;
    description: string;
    badge: string;
  }
> = {
  bhava_cusps: {
    title: "Bhava Cusps",
    description: "Cuspal degree, sign and KP lord hierarchy for all twelve houses.",
    badge: "12 Houses"
  },
  planetary_positions: {
    title: "Planetary Positions",
    description: "KP planetary longitude and lord hierarchy for the selected chart.",
    badge: "Planet Table"
  },
  significators: {
    title: "House Significators",
    description: "Select a house to inspect its significator chain.",
    badge: "12 Houses"
  },
  ruling_planets: {
    title: "Ruling Planets",
    description: "Ruling planets calculated for the selected chart reference time.",
    badge: "RP Basis"
  }
};

export const kpPlaceholderHierarchy = [
  { label: "Rashi Lord", value: "Moon" },
  { label: "Star Lord", value: "Saturn" },
  { label: "Sub Lord", value: "Venus" },
  { label: "Sub-sub Lord", value: "Jupiter" },
  { label: "Sookshma Lord", value: "Mercury" },
  { label: "Praana Lord", value: "Venus" },
  { label: "Deha Lord", value: "Ketu" }
];
