import { useMemo, useState } from "react";
import { Info, Orbit } from "lucide-react";

import { KpSectionCard } from "../../shared/KpSectionCard";
import { PlanetaryPositionsTable } from "./PlanetaryPositionsTable";
import { getPlanetaryPositionRows } from "./planetaryPositionUtils";

export function PlanetaryPositionsSection() {
  const [expandedPlanet, setExpandedPlanet] = useState<string | null>(null);
  const rows = useMemo(() => getPlanetaryPositionRows(), []);

  const handleTogglePlanet = (planetId: string) => {
    setExpandedPlanet((current) => (current === planetId ? null : planetId));
  };

  return (
    <KpSectionCard
      actions={
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#efe7ff] text-[#3e1594]">
          <Info aria-hidden="true" className="h-5 w-5" />
        </span>
      }
      icon={Orbit}
      subtitle="KP planetary longitude and lord hierarchy (Rashi Lord, Star Lord and Sub Lord) for the selected chart."
      title="Planetary Positions"
    >
      <PlanetaryPositionsTable
        expandedPlanet={expandedPlanet}
        onTogglePlanet={handleTogglePlanet}
        rows={rows}
      />
    </KpSectionCard>
  );
}
