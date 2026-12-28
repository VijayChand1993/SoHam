import {
  BhavaChalitChartResponse,
  BhavaChalitHouse,
  HousePredictionOccupantRequest,
  HousePredictionRequest,
  HouseSignificator,
  HouseSignificatorsChartResponse,
  KpChartResponse,
  PositionRow,
  SignificatorPlanet
} from "../../../api/kpClient";
import {
  BuildHousePredictionRequestInput,
  HouseSignificatorLevelRow,
  SelectedHouseSignificatorContext
} from "./types";

export function findHouseSignificator(
  houseSignificators: HouseSignificatorsChartResponse | undefined,
  houseNumber: number
): HouseSignificator | null {
  return (
    houseSignificators?.houses.find(
      (house) => house.house_number === houseNumber
    ) ?? null
  );
}

export function findBhavaHouse(
  bhavaChalitChart: BhavaChalitChartResponse | undefined,
  houseNumber: number
): BhavaChalitHouse | null {
  return (
    bhavaChalitChart?.houses.find(
      (house) => house.house_number === houseNumber
    ) ?? null
  );
}

export function findKpCusp(
  kpChart: KpChartResponse | undefined,
  houseNumber: number
): PositionRow | null {
  return kpChart?.cusps[houseNumber - 1] ?? null;
}

export function getSelectedHouseSignificatorContext({
  bhavaChalitChart,
  houseNumber,
  houseSignificators,
  kpChart
}: {
  bhavaChalitChart?: BhavaChalitChartResponse;
  houseNumber: number;
  houseSignificators?: HouseSignificatorsChartResponse;
  kpChart?: KpChartResponse;
}): SelectedHouseSignificatorContext {
  return {
    bhavaHouse: findBhavaHouse(bhavaChalitChart, houseNumber),
    cusp: findKpCusp(kpChart, houseNumber),
    houseNumber,
    houseSignificator: findHouseSignificator(houseSignificators, houseNumber)
  };
}

export function getLevelItems(
  house: HouseSignificator | null | undefined,
  levelNumber: number
): SignificatorPlanet[] {
  return house?.levels.find((level) => level.level === levelNumber)?.items ?? [];
}

export function formatSignificatorPlanetList(items: SignificatorPlanet[]) {
  if (!items.length) {
    return "-";
  }

  return items
    .map((item) => {
      const significations = item.significations.length
        ? ` (${item.significations.join(", ")})`
        : "";

      if (item.is_duplicate_replacement && item.original_short_name) {
        return `${item.short_name} (${item.original_short_name})${significations}`;
      }

      return `${item.short_name}${significations}`;
    })
    .join(", ");
}

export function buildHouseSignificatorLevelRows(
  house: HouseSignificator | null | undefined
): HouseSignificatorLevelRow[] {
  return [1, 2, 3].map((level) => {
    const planets = getLevelItems(house, level);

    return {
      label: `Level ${level}`,
      level,
      planets,
      text: formatSignificatorPlanetList(planets)
    };
  });
}

export function buildSignificatorLookup(houses: HouseSignificator[]) {
  const lookup = new Map<string, SignificatorPlanet>();

  houses.forEach((house) => {
    house.levels.forEach((level) => {
      level.items.forEach((item) => {
        lookup.set(item.short_name.toLowerCase(), item);
        lookup.set(item.planet.toLowerCase(), item);
        if (item.original_short_name) {
          lookup.set(item.original_short_name.toLowerCase(), item);
        }
        if (item.original_planet) {
          lookup.set(item.original_planet.toLowerCase(), item);
        }
      });
    });
  });

  return lookup;
}

export function findLordSignifications(
  lookup: Map<string, SignificatorPlanet>,
  lord: string
) {
  return lookup.get(lord.toLowerCase())?.significations ?? [];
}

export function buildHousePredictionOccupants({
  bhavaHouse,
  houseSignificators
}: {
  bhavaHouse: BhavaChalitHouse | null | undefined;
  houseSignificators: HouseSignificatorsChartResponse;
}): HousePredictionOccupantRequest[] {
  const significatorLookup = buildSignificatorLookup(houseSignificators.houses);

  return (
    bhavaHouse?.planets.map((planet) => ({
      name: planet.name,
      short_name: planet.short_name,
      rashi_sign: planet.rashi_sign,
      degree: planet.degree,
      bhava_house_number: planet.bhava_house_number,
      significations: findLordSignifications(
        significatorLookup,
        planet.short_name
      )
    })) ?? []
  );
}

export function buildHousePredictionRequest({
  bhavaChalitChart,
  birthDateTime,
  houseNumber,
  houseSignificators,
  kpChart,
  location,
  mode = "birth_chart",
  question = null,
  settings
}: BuildHousePredictionRequestInput): HousePredictionRequest {
  if (!houseSignificators) {
    throw new Error("House significators are not available.");
  }

  const houseSignificator = findHouseSignificator(
    houseSignificators,
    houseNumber
  );
  if (!houseSignificator) {
    throw new Error(`House ${houseNumber} significator data is missing.`);
  }

  const bhavaHouse = findBhavaHouse(bhavaChalitChart, houseNumber);
  if (!bhavaHouse) {
    throw new Error(`House ${houseNumber} Bhava context is missing.`);
  }

  return {
    house_number: houseNumber,
    mode,
    question,
    chart_context: {
      birth_datetime:
        birthDateTime ??
        kpChart?.birth_datetime ??
        bhavaChalitChart?.birth_datetime ??
        null,
      location: location ?? kpChart?.location ?? bhavaChalitChart?.location ?? null,
      settings:
        settings ??
        kpChart?.settings ??
        bhavaChalitChart?.settings,
      selected_house: {
        house_number: houseNumber,
        house_significator: houseSignificator,
        occupants: buildHousePredictionOccupants({
          bhavaHouse,
          houseSignificators
        })
      }
    },
    options: {
      include_technical_reasoning: true,
      include_reference_notes: mode === "birth_chart",
      language: "en"
    }
  };
}
