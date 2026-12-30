import { KpLordHierarchyItem, KpStatusTone } from "../../types";

export type PlanetaryPositionRow = {
  id: string;
  planet: string;
  symbol: string;
  symbolClassName: string;
  sign: string;
  degree: string;
  starLord: string;
  subLord: string;
  status: string;
  statusTone: KpStatusTone;
  hierarchy: KpLordHierarchyItem[];
  summary: string;
};

const planetaryRows: PlanetaryPositionRow[] = [
  {
    degree: "18° 24' 10\"",
    hierarchy: [
      { label: "Rashi Lord", value: "Jupiter" },
      { label: "Star Lord", value: "Mercury" },
      { label: "Sub Lord", value: "Mercury" },
      { label: "Sub-sub Lord", value: "Venus" },
      { label: "Sookshma Lord", value: "Saturn" },
      { label: "Praana Lord", value: "Moon" },
      { label: "Deha Lord", value: "Mars" }
    ],
    id: "sun",
    planet: "Sun",
    sign: "Pisces",
    starLord: "Mercury",
    status: "Direct",
    statusTone: "supportive",
    subLord: "Mercury",
    summary: "Sun is direct in Pisces at 18° 24' 10\" in the star and sub of Mercury.",
    symbol: "☉",
    symbolClassName: "text-[#ff8a00]"
  },
  {
    degree: "09° 29' 36\"",
    hierarchy: [
      { label: "Rashi Lord", value: "Moon" },
      { label: "Star Lord", value: "Saturn" },
      { label: "Sub Lord", value: "Venus" },
      { label: "Sub-sub Lord", value: "Mercury" },
      { label: "Sookshma Lord", value: "Ketu" },
      { label: "Praana Lord", value: "Sun" },
      { label: "Deha Lord", value: "Jupiter" }
    ],
    id: "moon",
    planet: "Moon",
    sign: "Cancer",
    starLord: "Saturn",
    status: "Direct",
    statusTone: "supportive",
    subLord: "Venus",
    summary: "Moon is direct in Cancer at 09° 29' 36\" in the star of Saturn and sub of Venus.",
    symbol: "☾",
    symbolClassName: "text-[#7c2cff]"
  },
  {
    degree: "25° 01' 12\"",
    hierarchy: [
      { label: "Rashi Lord", value: "Mercury" },
      { label: "Star Lord", value: "Jupiter" },
      { label: "Sub Lord", value: "Mercury" },
      { label: "Sub-sub Lord", value: "Moon" },
      { label: "Sookshma Lord", value: "Rahu" },
      { label: "Praana Lord", value: "Venus" },
      { label: "Deha Lord", value: "Saturn" }
    ],
    id: "mars",
    planet: "Mars",
    sign: "Gemini",
    starLord: "Jupiter",
    status: "Direct",
    statusTone: "supportive",
    subLord: "Mercury",
    summary: "Mars is direct in Gemini at 25° 01' 12\" in the star of Jupiter and sub of Mercury.",
    symbol: "♂",
    symbolClassName: "text-[#ff211c]"
  },
  {
    degree: "21° 01' 47\"",
    hierarchy: [
      { label: "Rashi Lord", value: "Saturn" },
      { label: "Star Lord", value: "Jupiter" },
      { label: "Sub Lord", value: "Jupiter" },
      { label: "Sub-sub Lord", value: "Venus" },
      { label: "Sookshma Lord", value: "Mercury" },
      { label: "Praana Lord", value: "Saturn" },
      { label: "Deha Lord", value: "Moon" }
    ],
    id: "mercury",
    planet: "Mercury",
    sign: "Aquarius",
    starLord: "Jupiter",
    status: "Retrograde",
    statusTone: "danger",
    subLord: "Jupiter",
    summary: "Mercury is retrograde in Aquarius at 21° 01' 47\" in the star and sub of Jupiter.",
    symbol: "☿",
    symbolClassName: "text-[#14953f]"
  },
  {
    degree: "15° 49' 03\"",
    hierarchy: [
      { label: "Rashi Lord", value: "Mercury" },
      { label: "Star Lord", value: "Moon" },
      { label: "Sub Lord", value: "Saturn" },
      { label: "Sub-sub Lord", value: "Rahu" },
      { label: "Sookshma Lord", value: "Venus" },
      { label: "Praana Lord", value: "Mercury" },
      { label: "Deha Lord", value: "Ketu" }
    ],
    id: "jupiter",
    planet: "Jupiter",
    sign: "Virgo",
    starLord: "Moon",
    status: "Direct",
    statusTone: "supportive",
    subLord: "Saturn",
    summary: "Jupiter is direct in Virgo at 15° 49' 03\" in the star of Moon and sub of Saturn.",
    symbol: "♃",
    symbolClassName: "text-[#7d21d9]"
  }
];

export function getPlanetaryPositionRows() {
  return planetaryRows;
}
