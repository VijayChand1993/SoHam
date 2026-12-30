import {
  Activity,
  Briefcase,
  Coins,
  Flower2,
  Flag,
  Heart,
  Home,
  Hourglass,
  Layers,
  TrendingUp,
  User,
  Users
} from "lucide-react";

import { KpLordHierarchyItem } from "../../types";

export type HouseSelectorItem = {
  house: number;
  label: string;
  icon: typeof User;
};

export type SignificatorChainItem = {
  level: number;
  role: string;
  planet: string;
  houses: number[];
};

export type HouseSignificatorDetail = {
  house: number;
  label: string;
  icon: typeof User;
  cuspSubLord: string;
  chain: SignificatorChainItem[];
  hierarchy: KpLordHierarchyItem[];
};

const houseSelectorItems: HouseSelectorItem[] = [
  { house: 1, icon: User, label: "Self" },
  { house: 2, icon: Coins, label: "Wealth" },
  { house: 3, icon: Flag, label: "Courage" },
  { house: 4, icon: Home, label: "Property" },
  { house: 5, icon: Users, label: "Children" },
  { house: 6, icon: Activity, label: "Disease" },
  { house: 7, icon: Heart, label: "Marriage" },
  { house: 8, icon: Hourglass, label: "Longevity" },
  { house: 9, icon: Flower2, label: "Fortune" },
  { house: 10, icon: Briefcase, label: "Career" },
  { house: 11, icon: TrendingUp, label: "Gains" },
  { house: 12, icon: Layers, label: "Losses" }
];

const cuspSubLords = [
  "Saturn",
  "Venus",
  "Rahu",
  "Moon",
  "Jupiter",
  "Ketu",
  "Mars",
  "Sun",
  "Saturn",
  "Mercury",
  "Venus",
  "Ketu"
];

const chainHouseSets = [
  [
    [1, 5, 9],
    [3, 7, 11],
    [1, 4, 10]
  ],
  [
    [2, 6, 10],
    [2, 7, 11],
    [5, 9, 12]
  ],
  [
    [3, 6, 11],
    [1, 3, 10],
    [2, 8, 12]
  ],
  [
    [4, 7, 12],
    [2, 4, 9],
    [1, 5, 11]
  ],
  [
    [2, 5, 9],
    [5, 10, 11],
    [1, 4, 7]
  ],
  [
    [6, 8, 12],
    [3, 6, 10],
    [2, 7, 11]
  ],
  [
    [1, 7, 11],
    [2, 5, 7],
    [4, 8, 12]
  ],
  [
    [8, 10, 12],
    [2, 6, 8],
    [3, 7, 11]
  ],
  [
    [1, 5, 9],
    [4, 9, 11],
    [2, 6, 10]
  ],
  [
    [2, 6, 10, 11],
    [3, 10, 11],
    [2, 5, 10]
  ],
  [
    [2, 7, 11],
    [1, 5, 11],
    [3, 6, 10]
  ],
  [
    [6, 8, 12],
    [4, 9, 12],
    [2, 7, 10]
  ]
];

export function getHouseSelectorItems() {
  return houseSelectorItems;
}

export function getHouseSignificatorDetails(): HouseSignificatorDetail[] {
  return houseSelectorItems.map((house, index) => {
    const cuspSubLord = cuspSubLords[index];
    const chainSets = chainHouseSets[index];

    return {
      ...house,
      chain: [
        {
          houses: chainSets[0],
          level: 1,
          planet: cuspSubLord,
          role: "Cusp Sub Lord"
        },
        {
          houses: chainSets[1],
          level: 2,
          planet: index % 3 === 0 ? "Mercury" : index % 3 === 1 ? "Venus" : "Saturn",
          role: `Star Lord of ${cuspSubLord}`
        },
        {
          houses: chainSets[2],
          level: 3,
          planet: index % 2 === 0 ? "Mercury" : "Jupiter",
          role: "Star Lord of Level 2"
        }
      ],
      cuspSubLord,
      hierarchy: [
        { label: "Level 1", value: cuspSubLord },
        { label: "Level 2", value: index % 3 === 0 ? "Mercury" : index % 3 === 1 ? "Venus" : "Saturn" },
        { label: "Level 3", value: index % 2 === 0 ? "Mercury" : "Jupiter" }
      ]
    };
  });
}

export function formatHouseList(houses: number[]) {
  return houses.join(", ");
}
