export interface ChartHouse {
  house: number;
  planets: string[];
}

const positions: Record<number, { x: number; y: number }> = {
  1: { x: 150, y: 54 },
  2: { x: 66, y: 28 },
  3: { x: 24, y: 78 },
  4: { x: 75, y: 150 },
  5: { x: 24, y: 224 },
  6: { x: 78, y: 266 },
  7: { x: 150, y: 214 },
  8: { x: 252, y: 224 },
  9: { x: 245, y: 150 },
  10: { x: 268, y: 78 },
  11: { x: 224, y: 28 },
  12: { x: 150, y: 112 }
};

const planetColors: Record<string, string> = {
  Asc: "#1428b5",
  Su: "#c01822",
  Mo: "#1428b5",
  Ma: "#c01822",
  Me: "#159447",
  Ju: "#121034",
  Ve: "#159447",
  Sa: "#121034",
  Ra: "#1428b5",
  Ke: "#121034"
};

const houseHitAreas: Record<number, string> = {
  1: "150,0 225,75 150,150 75,75",
  2: "0,0 150,0 75,75",
  3: "0,0 75,75 150,150 0,150",
  4: "0,150 75,75 150,150 75,225",
  5: "0,150 75,225 0,300",
  6: "0,300 75,225 150,300",
  7: "150,150 225,225 150,300 75,225",
  8: "150,300 225,225 300,300",
  9: "150,150 225,75 300,150 225,225",
  10: "300,0 300,150 225,75",
  11: "150,0 300,0 225,75",
  12: "75,75 150,0 225,75 150,150"
};

export function NorthIndianDiamondChart({
  houses,
  selectedHouse,
  onHouseSelect
}: {
  houses: ChartHouse[];
  selectedHouse: number;
  onHouseSelect: (house: number) => void;
}) {
  const getHouse = (number: number) => houses.find((house) => house.house === number);

  return (
    <svg
      aria-label="Interactive North Indian rashi chart"
      className="h-auto w-full"
      role="img"
      viewBox="0 0 300 300"
    >
      <rect
        fill="#fffdf9"
        height="298"
        rx="3"
        stroke="#8f78bf"
        strokeWidth="1.4"
        width="298"
        x="1"
        y="1"
      />

      <g fill="none" stroke="#8f78bf" strokeLinejoin="round" strokeWidth="1.2">
        <path d="M0 0 L150 150 L300 300" />
        <path d="M300 0 L150 150 L0 300" />
        <path d="M150 0 L300 150 L150 300 L0 150 Z" />
      </g>

      {Object.entries(houseHitAreas).map(([key, points]) => {
        const house = Number(key);
        const active = selectedHouse === house;

        return (
          <polygon
            aria-label={`Select house ${house}`}
            className="cursor-pointer transition-colors"
            fill={active ? "#eadbff" : "transparent"}
            fillOpacity={active ? 0.52 : 0}
            key={house}
            onClick={() => onHouseSelect(house)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                onHouseSelect(house);
              }
            }}
            points={points}
            role="button"
            stroke={active ? "#ad8ddd" : "transparent"}
            strokeWidth="1"
            tabIndex={0}
          />
        );
      })}

      {Array.from({ length: 12 }, (_, index) => {
        const houseNumber = index + 1;
        const position = positions[houseNumber];
        const planets = getHouse(houseNumber)?.planets ?? [];

        return (
          <g
            className="cursor-pointer"
            key={houseNumber}
            onClick={() => onHouseSelect(houseNumber)}
          >
            <text
              fill="#100943"
              fontSize="13"
              fontWeight="700"
              textAnchor="middle"
              x={position.x}
              y={position.y}
            >
              {houseNumber}
            </text>
            {planets.map((planet, planetIndex) => (
              <text
                fill={planetColors[planet] ?? "#3a2455"}
                fontSize="13"
                fontWeight="800"
                key={`${houseNumber}-${planet}-${planetIndex}`}
                textAnchor="middle"
                x={position.x}
                y={position.y + 18 + planetIndex * 16}
              >
                {planet}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
